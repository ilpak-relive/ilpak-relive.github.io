// Builds the static site into dist/ from content/ and src/ (design D2).
//   node tools/build.mjs [--program <path>] [--out <dir>]

import { createHash } from "node:crypto";
import { readFile, writeFile, copyFile, mkdir, rm } from "node:fs/promises";
import { resolve, join, dirname, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { validateEvent, validateProgram } from "../src/validate.mjs";
import { renderMain, renderLineup, renderTimetable, renderRewind } from "../src/render.mjs";
import { isDeckFile } from "../src/rewind.mjs";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));

const PAGES = [
  { file: "index.html", root: "", path: "", render: renderMain },
  { file: "lineup/index.html", root: "../", path: "lineup/", render: renderLineup },
  { file: "timetable/index.html", root: "../", path: "timetable/", render: renderTimetable },
  { file: "rewind/index.html", root: "../", path: "rewind/", render: renderRewind },
];

const SVGS = {
  wordmark: "src/wordmark.svg",
  file: "src/icons/file.svg",
  mascot: "src/icons/mascot.svg",
  cursor: "src/icons/cursor.svg",
  grid: "src/icons/grid.svg",
};

const ASSETS = [
  { from: "src/styles.css", to: "assets/styles.css" },
  { from: "src/og-image.png", to: "assets/og-image.png" },
  { from: "src/icons/mascot.svg", to: "assets/favicon.svg" }, // add-favicon: the CRT's CHIIKAWA.BMP icon, unchanged
];

// Folders build() must never delete, even when --out points at them by mistake.
const PROTECTED = new Set(["src", "content", "tools", "tests", "visual", "design", "openspec", ".git", ".github"]);

export class ProgramError extends Error {
  /** @param {string[]} errors */
  constructor(errors) {
    super(errors.join("\n"));
    this.name = "ProgramError";
    this.errors = errors;
  }
}

async function loadJson(label, path, errors) {
  let text;
  try {
    text = await readFile(path, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") errors.push(`${label}: file not found at ${path}`);
    else errors.push(`${label}: cannot read ${path} (${err.message})`);
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    errors.push(`${label}: invalid JSON (${err.message})`);
    return undefined;
  }
}

/** Reads and validates both content files; throws ProgramError on any problem. */
export async function loadContent({ eventPath, programPath }) {
  const loadErrors = [];
  const event = await loadJson("event.json", eventPath, loadErrors);
  const program = await loadJson("program.json", programPath, loadErrors);
  if (loadErrors.length > 0) throw new ProgramError(loadErrors);

  const errors = [...validateEvent(event), ...validateProgram(program, event)];
  if (errors.length > 0) throw new ProgramError(errors);
  return { event, program };
}

/** Reads the encrypted deck (add-rewind-page D7); throws ProgramError when it is missing or not encrypted. */
async function loadDeck(path) {
  let bytes;
  try {
    bytes = await readFile(path);
  } catch (err) {
    if (err.code !== "ENOENT") throw new ProgramError([`rewind.bin: cannot read ${path} (${err.message})`]);
    throw new ProgramError([
      `rewind.bin: file not found at ${path} (create it with node tools/encrypt-rewind.mjs <deck.html>)`,
    ]);
  }
  if (!isDeckFile(bytes)) throw new ProgramError(["rewind.bin: not an encrypted deck file"]);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { bytes, sha256, name: `deck-${sha256.slice(0, 12)}.bin` };
}

/** Throws when a script would end its inline <script> element early. */
export function assertInlineScript(source) {
  if (/<\/script/i.test(source)) throw new Error("src/rewind.mjs: must not contain a closing script tag");
}

/** Throws when the deck's theme would end its <style> element early. */
export function assertInlineStyle(source) {
  if (source.includes("</")) throw new Error("deck-theme.css: must not contain </");
}

/** Throws unless out is a folder build() may delete: not the repository, a parent of it, or a source folder. */
export function assertSafeOutDir(out, root = ROOT) {
  // From out, the repository is reached by going up ("..") unless out is the repository or a parent of it.
  if (relative(out, root).split(sep)[0] !== "..") {
    throw new Error(`refusing to replace ${out}: it is the repository or one of its parents`);
  }
  const [top] = relative(root, out).split(sep);
  if (PROTECTED.has(top)) {
    throw new Error(`refusing to replace ${out}: it is inside a source folder`);
  }
}

const trimmed = (item) =>
  Object.fromEntries(Object.entries(item).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));

/**
 * Validates content, then replaces outDir with the pages, their assets and the encrypted deck.
 * Relative paths resolve against the repository root.
 * @returns {Promise<{ pages: string[] }>}
 */
export async function build({
  eventPath = "content/event.json",
  programPath = "content/program.json",
  rewindPath = "content/rewind.bin",
  deckThemePath = "src/deck-theme.css",
  outDir = "dist",
} = {}) {
  const { event, program } = await loadContent({
    eventPath: resolve(ROOT, eventPath),
    programPath: resolve(ROOT, programPath),
  });
  const deck = await loadDeck(resolve(ROOT, rewindPath));
  const rewindScript = (await readFile(join(ROOT, "src/rewind.mjs"), "utf8")).trim();
  assertInlineScript(rewindScript);
  const deckTheme = (await readFile(resolve(ROOT, deckThemePath), "utf8")).trim();
  assertInlineStyle(deckTheme);
  const out = resolve(ROOT, outDir);
  assertSafeOutDir(out);

  const svgs = {};
  for (const [key, file] of Object.entries(SVGS)) {
    svgs[key] = (await readFile(join(ROOT, file), "utf8")).trim();
  }

  const lineup = program.lineup.map(trimmed);
  const timetable = program.timetable.map(trimmed);
  const base = {
    siteUrl: event.siteUrl,
    stages: event.stages.map(trimmed),
    lineup,
    timetable,
    lineupLocked: lineup.length === 0,
    timetableLocked: timetable.length === 0,
    svgs,
    rewindScript,
    deckTheme,
    deckFile: deck.name,
    deckSha256: deck.sha256,
  };

  await rm(out, { recursive: true, force: true });
  for (const { file, root, path, render } of PAGES) {
    const target = join(out, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, render({ ...base, root, pageUrl: event.siteUrl + path }));
  }
  for (const { from, to } of ASSETS) {
    const target = join(out, to);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(ROOT, from), target);
  }
  await writeFile(join(out, "rewind", deck.name), deck.bytes);
  return { pages: PAGES.map((p) => p.file) };
}

function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    if ((flag === "--program" || flag === "--out") && value !== undefined) {
      options[flag === "--program" ? "programPath" : "outDir"] = resolve(process.cwd(), value);
      i += 1;
    } else {
      throw new Error(`usage: node tools/build.mjs [--program <path>] [--out <dir>] (got ${flag})`);
    }
  }
  return options;
}

async function main() {
  try {
    const result = await build(parseArgs(process.argv.slice(2)));
    process.stdout.write(`built ${result.pages.length} pages\n`);
  } catch (err) {
    if (err instanceof ProgramError) process.stderr.write(`${err.errors.join("\n")}\n`);
    else process.stderr.write(`${err.message}\n`);
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
