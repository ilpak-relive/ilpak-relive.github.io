// Builds the static site into dist/ from content/ and src/ (design D2).
//   node tools/build.mjs [--program <path>] [--out <dir>]
// The event pages are encrypted with the password in the environment variable SITE_PASSWORD (lock-event-site D1).
// It is not an option, which would stay in the shell history and show in the process list.

import { createHash } from "node:crypto";
import { readFile, readdir, writeFile, copyFile, mkdir, rm } from "node:fs/promises";
import { resolve, join, dirname, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { validateEvent, validateProgram } from "../src/validate.mjs";
import { PAGE_TITLES, renderMain, renderLineup, renderTimetable, renderRewind, renderSiteLock } from "../src/render.mjs";
import { isDeckFile } from "../src/rewind.mjs";
import { deriveSiteKey, encryptPage, sitePasswordProblem } from "../src/site-lock.mjs";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));

// A page with a lockTitle is deployed encrypted, behind a password screen of that title.
const PAGES = [
  { file: "index.html", root: "", path: "", render: renderMain, lockTitle: PAGE_TITLES.main },
  { file: "lineup/index.html", root: "../", path: "lineup/", render: renderLineup, lockTitle: PAGE_TITLES.lineup },
  { file: "timetable/index.html", root: "../", path: "timetable/", render: renderTimetable, lockTitle: PAGE_TITLES.timetable },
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

const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);
// Where a JPEG keeps the place it was taken: Exif, or XMP.
const PHOTO_METADATA = ["Exif\0\0", "http://ns.adobe.com/xap/1.0/"];
const MAX_PHOTO_BYTES = 64 * 1024;

/** The file names in a photos folder, sorted. Git keeps no empty folder, so a missing one is empty. */
export async function photoFiles(dir) {
  try {
    return (await readdir(dir)).sort();
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

/** Why a photo cannot be published, or null. */
function photoProblem(name, bytes) {
  if (!bytes.subarray(0, JPEG_START.length).equals(JPEG_START)) return `${name} is not a JPEG image`;
  if (PHOTO_METADATA.some((mark) => bytes.includes(mark))) {
    return `${name} carries Exif or XMP data, which can hold the place it was taken; save it again without it`;
  }
  if (bytes.length > MAX_PHOTO_BYTES) {
    return `${name} is larger than 64 KB (${bytes.length} bytes); resize it to about 256x256`;
  }
  return null;
}

/**
 * Adds photoUrl, a data URL, to each act that names a photo in dir (publish-lineup D3, D4).
 * Throws ProgramError with one message per photo that cannot be used.
 */
export async function loadPhotos(lineup, dir) {
  // Compared with the folder's listing, because Windows opens KANE.JPG as kane.jpg and Linux does not.
  const files = await photoFiles(dir);
  const errors = [];
  const acts = [];
  for (const [i, act] of lineup.entries()) {
    if (act.photo === undefined) {
      acts.push(act);
      continue;
    }
    const path = join(dir, act.photo);
    let problem;
    if (!files.includes(act.photo)) problem = `file not found at ${path}`;
    else {
      try {
        const bytes = await readFile(path);
        problem = photoProblem(act.photo, bytes);
        acts.push({ ...act, photoUrl: `data:image/jpeg;base64,${bytes.toString("base64")}` });
      } catch (err) {
        problem = `cannot read ${path} (${err.code ?? err.message})`;
      }
    }
    if (problem) errors.push(`program.json lineup[${i}].photo: ${problem}`);
  }
  if (errors.length > 0) throw new ProgramError(errors);
  return acts;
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
export function assertInlineScript(source, name) {
  if (/<\/script/i.test(source)) throw new Error(`${name}: must not contain a closing script tag`);
}

/** Reads a script that goes into a page as it is. */
async function loadInlineScript(name) {
  const source = (await readFile(join(ROOT, name), "utf8")).trim();
  assertInlineScript(source, name);
  return source;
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
 * The event pages are written encrypted with sitePassword; without a usable one the build fails.
 * Lineup photos come from the photos/ folder next to program.json.
 * Relative paths resolve against the repository root.
 * @returns {Promise<{ pages: string[] }>}
 */
export async function build({
  eventPath = "content/event.json",
  programPath = "content/program.json",
  rewindPath = "content/rewind.bin",
  deckThemePath = "src/deck-theme.css",
  outDir = "dist",
  sitePassword = process.env.SITE_PASSWORD,
} = {}) {
  const programFile = resolve(ROOT, programPath);
  const { event, program } = await loadContent({
    eventPath: resolve(ROOT, eventPath),
    programPath: programFile,
  });
  const lineup = await loadPhotos(program.lineup.map(trimmed), join(dirname(programFile), "photos"));
  const deck = await loadDeck(resolve(ROOT, rewindPath));
  const rewindScript = await loadInlineScript("src/rewind.mjs");
  const deckTheme = (await readFile(resolve(ROOT, deckThemePath), "utf8")).trim();
  assertInlineStyle(deckTheme);
  const siteLockScript = await loadInlineScript("src/site-lock.mjs");
  const out = resolve(ROOT, outDir);
  assertSafeOutDir(out);
  const passwordProblem = sitePasswordProblem(sitePassword);
  if (passwordProblem) throw new ProgramError([passwordProblem]);
  const siteKey = await deriveSiteKey(sitePassword);

  const svgs = {};
  for (const [key, file] of Object.entries(SVGS)) {
    svgs[key] = (await readFile(join(ROOT, file), "utf8")).trim();
  }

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
    siteLockScript,
  };

  await rm(out, { recursive: true, force: true });
  for (const { file, root, path, render, lockTitle } of PAGES) {
    const target = join(out, file);
    const ctx = { ...base, root, pageUrl: event.siteUrl + path };
    let html = render(ctx);
    if (lockTitle) html = renderSiteLock(ctx, { title: lockTitle, payload: await encryptPage(html, siteKey) });
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);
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
