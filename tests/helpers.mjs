// Shared helpers for the node:test suites. Not a test file itself (no .test. in the name).

import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { encryptDeck } from "../src/rewind.mjs";
import { decryptPage, deriveSiteKey } from "../src/site-lock.mjs";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const repoPath = (...parts) => join(ROOT, ...parts);

// visual/ILPAK_Visual_Guide.md section 7: the confirmed TEASER_01 copy (design D8, first table).
export const GUIDE_COPY = [
  "ILPAK PRESENTS",
  "TEASER_01 // REBOOT",
  "BEYOND THE GROUP CHAT",
  "YEAR-END REUNION FESTIVAL",
  "2026.12.27 SUN",
  "MORE INFO COMING SOON",
  "NO GRADUATION FROM ILPAK.",
  "ILPAK_OS v2026.12",
  "> SYSTEM REBOOT...",
  "> MOUNTING 2026 ARCHIVE...",
  "> BRAINROT.DAT: LOADED",
  "> POLITICAL_FILTER: DISABLED",
  "> SANITY_CHECK: FAILED",
  "RESTORING ANNUAL LORE...",
  "70%",
  "2026_ARCHIVE",
  "×",
  "RAMGAK_ERR.LOG",
  "DR_HASSIUM.PHD",
  "ROOT_NOMAT.EXE",
  "3 FILES // RESTRICTED",
  "LINEUP.EXE",
  "[???]",
  "ACCESS LOCKED",
  "dfs.exe",
  "NCMBAE.DAT",
  "JEUNGKAL.SYS",
  "OSHI_LIST.JSON",
  "GRADUATION_DENIED.LOG",
  "XX_MIN_LATER.LOL",
  "CHIIKAWA.BMP",
];

// Design D8, second table: the only strings this change adds.
export const NAV = ["00_MAIN", "01_LINEUP", "02_TIMETABLE"];
export const TIME_VENUE = "19:00 KST // ONLINE ON DISCORD";
export const INVITE = "INVITE LINK: CHECK THE GROUP CHAT";
export const FOOTER = ["NO GRADUATION FROM ILPAK.", "2026.12.27 SUN // 19:00 KST // DISCORD"];
export const STAGE_LABELS = ["ROOT // CH_01", "HASSIUM // CH_02"];
export const EVENT_NAME = "ILPAK Re:LIVE 2026";
export const OG_DESCRIPTION = "2026.12.27 SUN 19:00 KST // ONLINE ON DISCORD";
export const TITLES = {
  main: "ILPAK Re:LIVE 2026",
  lineup: "LINEUP // ILPAK Re:LIVE 2026",
  timetable: "TIMETABLE // ILPAK Re:LIVE 2026",
};
export const PAGE_PATHS = { main: "", lineup: "lineup/", timetable: "timetable/" };

// add-rewind-page D11: a made-up deck stands in for content/rewind.bin, so tests run without that file.
export const DECK_PASSWORD = "Copper otter 7 lamp-post";
export const DECK_TEXT = "MADE-UP DECK 지어낸 자료";
export const DECK_HTML = `<!DOCTYPE html>\n<html lang="ko"><body><p>${DECK_TEXT}</p></body></html>\n`;

// lock-event-site D6: a made-up password, so tests never need the real one.
export const SITE_PASSWORD_FIXTURE = "Otter 42";

/** A session time range such as "19:00–19:30" (en dash) anywhere in a text. */
export const TIME_RANGE = /\d{2}:\d{2}–/;

// The five fixed design tokens from visual/ILPAK_Visual_Guide.md section 2.
export const GUIDE_COLORS = ["#030E0A", "#103924", "#70FF9D", "#38754D", "#D5FFE0"];

/** Normalises #abc / #aabbcc / #aabbccdd (and #abcd) to upper-case #AABBCC; null if not a color. */
export function normaliseHex(hex) {
  let digits = hex.slice(1);
  if (digits.length === 3 || digits.length === 4) {
    digits = [...digits].map((d) => d + d).join("");
  }
  if (digits.length !== 6 && digits.length !== 8) return null;
  return `#${digits.slice(0, 6).toUpperCase()}`;
}

/** Every hex color literal in a text, raw (as written). */
export function hexLiterals(text) {
  return text.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
}

/** Guide tokens plus every color already used in visual/ILPAK_template.svg (design D14). */
export async function allowedColors() {
  const template = await readFile(repoPath("visual/ILPAK_template.svg"), "utf8");
  const set = new Set(GUIDE_COLORS);
  for (const literal of hexLiterals(template)) {
    const color = normaliseHex(literal);
    if (color) set.add(color);
  }
  return set;
}

/** Literals that are not allowed palette colors (malformed lengths count as not allowed). */
export function disallowedHex(text, allowed) {
  return hexLiterals(text).filter((literal) => {
    const color = normaliseHex(literal);
    return color === null || !allowed.has(color);
  });
}

const COLOR_FUNCTIONS = /\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab|color)\(/i;
const COLOR_NAMES =
  /\b(?:white|black|red|green|blue|gray|grey|purple|pink|orange|yellow|cyan|magenta)\b/i;
const COLOR_PROPERTY =
  /(?:^|[\s;{"'])(color|background|background-color|border|border-(?:top|right|bottom|left)|border(?:-(?:top|right|bottom|left))?-color|outline|outline-color|fill|stroke|stop-color)\s*[:=]\s*("[^"]*"|'[^']*'|[^;}"'>]+)/gi;

/** Problems with the color rules of D14 besides hex literals: color functions and color names. */
export function colorRuleViolations(text) {
  const problems = [];
  const fn = text.match(COLOR_FUNCTIONS);
  if (fn) problems.push(`color function ${fn[0]}`);
  for (const m of text.matchAll(COLOR_PROPERTY)) {
    const value = m[2].replace(/^["']|["']$/g, "");
    const name = value.match(COLOR_NAMES);
    if (name) problems.push(`${m[1]}: ${value.trim()} (named color ${name[0]})`);
  }
  return problems;
}

export const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/**
 * Innermost CSS rules as { selector, body } (animate-backdrop D8). Comments go first, or a comment
 * above a rule would become part of its selector. Rules inside @media and @keyframes come out with
 * their own selector (".dots::before", "to"). Selector whitespace is collapsed to single spaces.
 */
export function cssRules(css) {
  return [...withoutComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].replace(/\s+/g, " ").trim(),
    body: m[2],
  }));
}

/** Reads a PNG's signature and IHDR size. */
export function pngInfo(buffer) {
  const signature = buffer.subarray(0, 8).equals(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );
  const ihdr = buffer.toString("ascii", 12, 16) === "IHDR";
  return {
    signature,
    ihdr,
    width: ihdr ? buffer.readUInt32BE(16) : 0,
    height: ihdr ? buffer.readUInt32BE(20) : 0,
  };
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text) {
  return text.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (whole, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : Number(body.slice(1));
      return String.fromCodePoint(code);
    }
    return ENTITIES[body.toLowerCase()] ?? whole;
  });
}

/** Visible-ish text of a page: tags become spaces, entities decoded, whitespace collapsed. */
export function pageText(html) {
  const body = html.replace(/<style[\s\S]*?<\/style>/gi, " ");
  return decodeEntities(body.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

/** Text nodes of <body>, one entry per node, decoded and trimmed, empty ones dropped. */
export function textNodes(html) {
  const body = html.slice(html.search(/<body[\s>]/i));
  return body
    .split(/<[^>]+>/)
    .map((t) => decodeEntities(t).replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Inner text of the first element matching an opening-tag regex source, e.g. "<h1[^>]*>". */
export function innerOf(html, openTag, tagName) {
  const open = html.match(new RegExp(openTag, "i"));
  if (!open) return null;
  const start = open.index + open[0].length;
  const end = html.indexOf(`</${tagName}>`, start);
  return html.slice(start, end);
}

/** [time, cell per stage...] for each row of the published timetable table. */
export function tableRows(html) {
  const body = innerOf(html, "<tbody[^>]*>", "tbody");
  if (body === null) throw new Error("no timetable table on the page");
  return body
    .split(/<tr\b/)
    .slice(1)
    .map((row) => {
      const time = pageText(innerOf(`<tr${row}`, "<th[^>]*>", "th"));
      const cells = row.split(/<td\b/).slice(1).map((cell) => pageText(`<td${cell.slice(0, cell.indexOf("</td>"))}`));
      return [time, ...cells];
    });
}

/** Text of each item of the narrow-screen timetable list, in page order. */
export function listItems(html) {
  const list = innerOf(html, '<ol class="tt-list"[^>]*>', "ol");
  if (list === null) throw new Error("no timetable list on the page");
  return list
    .split(/<li\b/)
    .slice(1)
    .map((item) => pageText(`<li${item.slice(0, item.indexOf("</li>"))}`));
}

export function metaContent(html, attr, name) {
  const re = new RegExp(`<meta\\s+${attr}="${name.replace(/[:]/g, "\\$&")}"\\s+content="([^"]*)"`, "i");
  const m = html.match(re);
  return m ? decodeEntities(m[1]) : null;
}

/** Every file under a folder, as full paths. */
export async function filesUnder(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Runs build() with the made-up passwords into dir, or a fresh temp dir (lock-event-site D6).
 * outDir is the build as deployed and locked its three event pages; openDir is a copy with those
 * pages opened, and pages their HTML. pages.rewind is the deployed one: its deck stays locked.
 */
export async function buildInto(build, { eventPath, programPath, dir }) {
  const root = dir ?? (await mkdtemp(join(tmpdir(), "ilpak-site-")));
  await mkdir(root, { recursive: true });
  const outDir = join(root, "dist");
  const openDir = join(root, "open");
  const rewindPath = join(root, "deck.bin");
  await writeFile(rewindPath, await encryptDeck(new TextEncoder().encode(DECK_HTML), DECK_PASSWORD));
  await build({ eventPath, programPath, rewindPath, outDir, sitePassword: SITE_PASSWORD_FIXTURE });
  const read = (p) => readFile(join(outDir, p), "utf8");

  await rm(openDir, { recursive: true, force: true });
  await cp(outDir, openDir, { recursive: true });
  const key = await deriveSiteKey(SITE_PASSWORD_FIXTURE);
  const pages = { rewind: await read("rewind/index.html") };
  const locked = {};
  for (const [page, path] of Object.entries(PAGE_PATHS)) {
    const file = `${path}index.html`;
    locked[page] = await read(file);
    const payload = locked[page].match(/ data-page="([^"]*)"/)?.[1];
    if (payload === undefined) throw new Error(`${file} is not locked`);
    pages[page] = await decryptPage(payload, key);
    await writeFile(join(openDir, file), pages[page]);
  }
  return { outDir, openDir, pages, locked, read, cleanup: () => rm(root, { recursive: true, force: true }) };
}
