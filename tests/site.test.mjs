// Checks the built site with the real content/event.json and a locked program (design D14).
// Test names start with the page they check ("main:", "lineup:", ...) so one page can be run
// alone with --test-name-pattern.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, resolve, relative, sep } from "node:path";

import { build, photoFiles } from "../tools/build.mjs";
import { validateProgram } from "../src/validate.mjs";
import * as render from "../src/render.mjs";
import {
  repoPath,
  buildInto,
  filesUnder,
  GUIDE_COPY,
  NAV,
  TIME_VENUE,
  INVITE,
  FOOTER,
  STAGE_LABELS,
  EVENT_NAME,
  OG_DESCRIPTION,
  TITLES,
  PAGE_PATHS,
  TIME_RANGE,
  pageText,
  textNodes,
  innerOf,
  tableRows,
  listItems,
  decodeEntities,
  metaContent,
  allowedColors,
  disallowedHex,
  colorRuleViolations,
  withoutComments,
  cssRules,
  pngInfo,
} from "./helpers.mjs";

const eventPath = repoPath("content/event.json");
const event = JSON.parse(await readFile(eventPath, "utf8"));
const site = await buildInto(build, {
  eventPath,
  programPath: repoPath("tests/fixtures/program-locked.json"),
});
after(() => site.cleanup());

const PAGES = Object.keys(TITLES);
const text = Object.fromEntries(PAGES.map((p) => [p, pageText(site.pages[p])]));

/** [name, html] of each event page opened, then of each as deployed behind the password (lock-event-site D6). */
const OPEN_AND_LOCKED = [
  ...PAGES.map((page) => ({ page, name: page, html: site.pages[page] })),
  ...PAGES.map((page) => ({ page, name: `locked ${page}`, html: site.locked[page] })),
];
/** Every deployed file, and every file of the copy with the event pages opened. */
const deployedAndOpenedFiles = async () => [...(await filesUnder(site.outDir)), ...(await filesUnder(site.openDir))];

const PAGE_FILES = { main: "index.html", lineup: "lineup/index.html", timetable: "timetable/index.html" };

/** The block of the at-rule starting at index `at` of comment-free CSS (braces counted): its inside and its end. */
function atRuleBlock(clean, at) {
  const open = clean.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < clean.length; i += 1) {
    if (clean[i] === "{") depth += 1;
    else if (clean[i] === "}" && (depth -= 1) === 0) return { inside: clean.slice(open + 1, i), end: i + 1 };
  }
  assert.fail(`${clean.slice(at, open)} is not closed`);
}

/** Splits CSS into the inside of `@media <query> { … }` and everything else. */
function splitMedia(css, query) {
  const clean = withoutComments(css);
  const at = clean.indexOf(`@media ${query} {`);
  assert.ok(at > -1, `@media ${query} present`);
  const { inside, end } = atRuleBlock(clean, at);
  return { inside, outside: clean.slice(0, at) + clean.slice(end) };
}

/** Declarations of a block of CSS text as a Map, values with whitespace collapsed (a later one wins). */
function declarationsOf(body) {
  const map = new Map();
  for (const [, prop, value] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)) map.set(prop, value.trim().replace(/\s+/g, " "));
  return map;
}

/** Declarations of every rule with exactly this selector, in any @media, in source order. */
const declarations = (rules, selector) =>
  declarationsOf(rules.filter((r) => r.selector === selector).map((r) => r.body).join("\n"));

/** Every `@keyframes` as name → { inside, stops: [{ stop, decls }] }, stops as written ("0%", "to"). */
function keyframesOf(css) {
  const clean = withoutComments(css);
  const out = new Map();
  for (const m of clean.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    const { inside } = atRuleBlock(clean, m.index);
    out.set(m[1], { inside, stops: cssRules(inside).map((r) => ({ stop: r.selector, decls: declarationsOf(r.body) })) });
  }
  return out;
}

/** "450ms" or "2s" → ms; the first time in a value such as an `animation` shorthand. */
function timeMs(value) {
  const m = value.match(/(?:^|\s)([\d.]+)(ms|s)\b/);
  assert.ok(m, `a time in "${value}"`);
  return Number(m[1]) * (m[2] === "s" ? 1000 : 1);
}

// ---------------------------------------------------------------- main page

test("main: guide section 7 copy is present verbatim", () => {
  const missing = GUIDE_COPY.filter((copy) => !text.main.includes(copy));
  assert.deepEqual(missing, []);
});

test("main: 2026_ARCHIVE window lists its three files (fix-hassium-filename)", () => {
  const archive = site.pages.main.match(/<div class="window window-archive">[\s\S]*?<p class="window-foot">[^<]*<\/p>/);
  assert.ok(archive, "2026_ARCHIVE window present");
  assert.equal(
    pageText(archive[0]),
    "2026_ARCHIVE × RAMGAK_ERR.LOG DR_HASSIUM.PHD ROOT_NOMAT.EXE 3 FILES // RESTRICTED",
  );
  assert.ok(!site.pages.main.includes("HASHUM"), "no misspelled HASSIUM left on the main page");
});

test("main: progress bar has 7 of 10 segments filled", () => {
  const bar = innerOf(site.pages.main, '<div class="progress-bar"[^>]*>', "div");
  assert.ok(bar, "progress bar present");
  assert.equal(bar.match(/class="seg seg-on"/g)?.length, 7);
  assert.equal(bar.match(/class="seg seg-off"/g)?.length, 3);
  assert.match(site.pages.main, /role="progressbar" aria-valuenow="70"/);
  // animate-main-crt D6: the dark LED is the activity light, the bright one stays on.
  assert.ok(
    site.pages.main.includes('<span class="led led-activity"></span><span class="led led-on"></span>'),
    "activity LED, then power LED",
  );
});

test("main: time, venue and invite lines", () => {
  assert.ok(text.main.includes(TIME_VENUE));
  assert.ok(text.main.includes(INVITE));
});

test("main: <h1> and <title> carry the event name", () => {
  const h1 = innerOf(site.pages.main, "<h1[^>]*>", "h1");
  assert.ok(h1, "<h1> present");
  assert.equal(pageText(h1), EVENT_NAME);
  assert.match(h1, /<svg\b/, "the wordmark is drawn inside <h1>");
  assert.equal(pageText(innerOf(site.pages.main, "<title>", "title")), EVENT_NAME);
});

test("main: layout-check hooks wrap the date, time and venue", () => {
  const hook = (name) => {
    const m = site.pages.main.match(new RegExp(`<(\\w+)[^>]*data-check="${name}"[^>]*>([^<]*)</\\1>`));
    return m ? m[2].trim() : null;
  };
  assert.equal(hook("date"), "2026.12.27 SUN");
  assert.equal(hook("time"), "19:00 KST //");
  assert.equal(hook("venue"), "ONLINE ON DISCORD");
});

test("main: desktop columns hold brand and date on the left, CRT, windows and files on the right", () => {
  const html = site.pages.main;
  const left = html.indexOf('<div class="col-left">');
  const right = html.indexOf('<div class="col-right">');
  assert.ok(left > -1 && right > left, "col-left comes before col-right");
  const at = (needle) => html.indexOf(needle);
  for (const block of ['class="brand"', 'class="wordmark"', 'class="date-block"', 'class="banner"']) {
    assert.ok(at(block) > left && at(block) < right, `${block} in the left column`);
  }
  for (const block of ['class="computer"', 'class="windows"', 'class="files"']) {
    assert.ok(at(block) > right, `${block} in the right column`);
  }
});

test("main: LINEUP.EXE stays locked", () => {
  assert.ok(text.main.includes("[???]"));
  assert.ok(text.main.includes("ACCESS LOCKED"));
  assert.ok(!text.main.includes("ACCESS GRANTED"));
});

/** The boot times render.mjs writes into the main page (animate-main-crt D2), in ms. */
function bootTimelineOf(html) {
  const lines = [
    ...html.matchAll(
      /<p class="term[^"]*\bterm-typed" style="--boot-delay: (\d+)ms; --boot-steps: (\d+); --boot-duration: (\d+)ms"><span class="term-text">([^<]*)<\/span><\/p>/g,
    ),
  ].map((m) => ({ delay: Number(m[1]), steps: Number(m[2]), duration: Number(m[3]), text: decodeEntities(m[4]) }));
  const one = (re) => {
    const all = [...html.matchAll(re)];
    assert.equal(all.length, 1, `one match for ${re}`);
    return Number(all[0][1]);
  };
  return {
    lines,
    progress: one(/<div class="progress boot" style="--boot-delay: (\d+)ms">/g),
    segments: [...html.matchAll(/<span class="seg seg-on" style="--boot-delay: (\d+)ms"><\/span>/g)].map((m) => Number(m[1])),
    value: one(/<span class="term progress-value boot" style="--boot-delay: (\d+)ms">70%<\/span>/g),
  };
}

test("main: CRT boot timeline (animate-main-crt D2)", async () => {
  const html = site.pages.main;
  const boot = bootTimelineOf(html);
  const rules = cssRules(await site.read("assets/styles.css"));
  const powerOn = timeMs(declarations(rules, ".crt-screen::before").get("animation") ?? "");
  const segFill = timeMs(declarations(rules, ".seg-on").get("animation-duration") ?? "");
  const bootIn = timeMs(declarations(rules, ".boot").get("animation-duration") ?? "");
  assert.ok(boot.lines[0]?.delay >= powerOn, `typing starts after the ${powerOn}ms power-on`);

  assert.deepEqual(boot.lines.map((l) => l.text), GUIDE_COPY.slice(7, 14), "seven typed lines in guide order");
  for (const [i, line] of boot.lines.entries()) {
    assert.equal(line.steps, [...line.text].length, `${line.text}: one step per character`);
    assert.equal(line.duration, line.steps * 18, `${line.text}: 18ms per character`);
    if (i > 0) {
      const before = boot.lines[i - 1];
      assert.ok(line.delay > before.delay + before.duration, `${line.text} starts after the line above ends`);
    }
  }
  const last = boot.lines.at(-1);
  assert.ok(boot.progress > last.delay + last.duration, "progress row after the last line ends");

  assert.equal(boot.segments.length, 7, "seven filled segments carry a delay");
  assert.ok(boot.segments[0] > boot.progress, "first segment fills after the progress row appears");
  for (let i = 1; i < boot.segments.length; i += 1) {
    assert.ok(boot.segments[i] > boot.segments[i - 1], `segment ${i + 1} fills after segment ${i}`);
  }
  assert.ok(boot.value > boot.segments.at(-1), "70% after the last segment");
  assert.ok(boot.value >= boot.segments.at(-1) + segFill, "70% after the last segment has filled");
  assert.ok(boot.value + bootIn <= 6000, `boot ends by 6s (${boot.value + bootIn}ms)`);

  assert.doesNotMatch(html, /class="[^"]*\bboot-\d/, "no boot-<k> classes");
});

// ---------------------------------------------------------------- lineup page

test("lineup: title and locked window, and no stage", () => {
  for (const copy of ["ARTIST LINEUP", "LINEUP.EXE", "×", "[???]", "ACCESS LOCKED"]) {
    assert.ok(text.lineup.includes(copy), copy);
  }
  for (const copy of [...STAGE_LABELS, "STAGE"]) assert.ok(!text.lineup.includes(copy), copy);
  assert.doesNotMatch(site.pages.lineup, /class="page-subtitle"/, "no empty subtitle");
});

test("lineup: no performer cards while locked", () => {
  assert.doesNotMatch(site.pages.lineup, /class="card\b/);
  assert.ok(!text.lineup.includes("ACCESS GRANTED"));
});

// ---------------------------------------------------------------- timetable page

test("timetable: title, subtitle, stage heads and locked window", () => {
  for (const copy of ["TIMETABLE", FOOTER[1], ...STAGE_LABELS, "TIMETABLE.SYS", "×", "[???]", "ACCESS LOCKED"]) {
    assert.ok(text.timetable.includes(copy), copy);
  }
  assert.ok(!text.timetable.includes("TIME (KST)"), "time column head only when published");
});

test("timetable: no session rows or time ranges while locked", () => {
  for (const page of PAGES) assert.doesNotMatch(text[page], TIME_RANGE, page);
  assert.doesNotMatch(site.pages.timetable, /<table\b|class="tt-list"/);
});

// ---------------------------------------------------------------- every page

test("all pages: navigation marks only the current page", () => {
  for (const page of PAGES) {
    const nav = innerOf(site.pages[page], "<nav[^>]*>", "nav");
    assert.ok(nav, `${page} has <nav>`);
    assert.deepEqual(pageText(nav).split(" "), NAV);
    const current = [...nav.matchAll(/<a\b[^>]*aria-current="page"[^>]*>([^<]*)</g)].map((m) => m[1].trim());
    assert.deepEqual(current, [NAV[PAGES.indexOf(page)]], page);
  }
});

test("all pages: footer copy", () => {
  for (const page of PAGES) {
    const footer = innerOf(site.pages[page], "<footer[^>]*>", "footer");
    assert.ok(footer, `${page} has <footer>`);
    for (const copy of FOOTER) assert.ok(pageText(footer).includes(copy), `${page}: ${copy}`);
  }
});

test("all pages: titles and Open Graph tags", () => {
  for (const { page, name, html } of OPEN_AND_LOCKED) {
    const title = pageText(innerOf(html, "<title>", "title"));
    assert.equal(title, TITLES[page], name);
    assert.equal(metaContent(html, "property", "og:title"), title, name);
    assert.equal(metaContent(html, "property", "og:description"), OG_DESCRIPTION, name);
    assert.equal(metaContent(html, "property", "og:type"), "website", name);
    assert.equal(metaContent(html, "property", "og:url"), event.siteUrl + PAGE_PATHS[page], name);
    const image = metaContent(html, "property", "og:image");
    assert.equal(image, `${event.siteUrl}assets/og-image.png`, name);
    assert.match(image, /^https:\/\/.*\.png$/);
  }
});

// move-to-org-pages: the public address is the organization site's root. The expected values are
// written out in full, not built from PAGE_PATHS, so a slip in joining the page path is caught too.
test("all pages: public address is https://ilpak-relive.github.io/", () => {
  assert.equal(event.siteUrl, "https://ilpak-relive.github.io/");
  const OG_URL = {
    main: "https://ilpak-relive.github.io/",
    lineup: "https://ilpak-relive.github.io/lineup/",
    timetable: "https://ilpak-relive.github.io/timetable/",
  };
  for (const { page, name, html } of OPEN_AND_LOCKED) {
    assert.equal(metaContent(html, "property", "og:url"), OG_URL[page], `${name} og:url`);
    assert.equal(
      metaContent(html, "property", "og:image"),
      "https://ilpak-relive.github.io/assets/og-image.png",
      `${name} og:image`,
    );
  }
});

test("all pages: robots noindex, nofollow", () => {
  for (const { name, html } of OPEN_AND_LOCKED) {
    assert.equal(metaContent(html, "name", "robots"), "noindex, nofollow", name);
  }
});

// add-favicon: the tab icon is the CRT desktop's CHIIKAWA.BMP icon, linked relatively so a subpath deploy finds it.
const FAVICON_HREF = { main: "assets/favicon.svg", lineup: "../assets/favicon.svg", timetable: "../assets/favicon.svg" };
/** Every <link> whose rel names an icon ("icon", "shortcut icon", "apple-touch-icon", ...). */
const iconLinks = (html) => [...html.matchAll(/<link\b[^>]*\brel="[^"]*icon[^"]*"[^>]*>/gi)].map((m) => m[0]);

test("all pages: one SVG favicon link, relative to the page (add-favicon)", () => {
  for (const { page, name, html } of OPEN_AND_LOCKED) {
    assert.deepEqual(
      iconLinks(html),
      [`<link rel="icon" type="image/svg+xml" href="${FAVICON_HREF[page]}">`],
      `${name} has exactly one icon link`,
    );
  }
});

test("all pages: every favicon link resolves to the same built assets/favicon.svg (add-favicon)", async () => {
  const favicon = join(site.outDir, "assets/favicon.svg");
  for (const { page, name, html } of OPEN_AND_LOCKED) {
    const [link] = iconLinks(html);
    const href = link?.match(/\bhref="([^"]*)"/)?.[1];
    assert.ok(href, `${name} has an icon link with an href`);
    assert.equal(resolve(dirname(join(site.outDir, PAGE_FILES[page])), href), favicon, `${name}: ${href}`);
  }
  await stat(favicon).catch(() => assert.fail(`${favicon} does not exist`));
});

test("assets: favicon.svg is src/icons/mascot.svg byte for byte (add-favicon)", async () => {
  const built = await readFile(join(site.outDir, "assets/favicon.svg"));
  assert.ok(built.equals(await readFile(repoPath("src/icons/mascot.svg"))), "favicon.svg matches the CRT icon file");
});

test("fonts: Galmuri7 from the pinned CDN, no Space Mono (replace-logo-and-title-font D4)", async () => {
  assert.equal(render.GALMURI_CSS_URL, "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css");
  for (const { name, html } of OPEN_AND_LOCKED) {
    assert.ok(html.includes(`<link rel="stylesheet" href="${render.GALMURI_CSS_URL}">`), `${name} links the Galmuri CSS`);
  }
  for (const file of await deployedAndOpenedFiles()) {
    const body = await readFile(file, "latin1");
    assert.ok(!body.includes("Space Mono") && !body.includes("Space+Mono"), `${file} has no Space Mono`);
  }
});

test("all pages: no <script>", () => {
  for (const page of PAGES) assert.doesNotMatch(site.pages[page], /<script\b/i, page);
});

test("all pages: no Korean characters", () => {
  for (const page of PAGES) {
    assert.doesNotMatch(site.pages[page], /[ᄀ-ᇿ㄰-㆏가-힯]/, page);
  }
});

test("all pages: every visible string comes from design D8", () => {
  const allowed = new Set([
    ...GUIDE_COPY,
    ...NAV,
    "19:00 KST //",
    "ONLINE ON DISCORD",
    INVITE,
    ...FOOTER,
    EVENT_NAME,
    "ARTIST LINEUP",
    ...STAGE_LABELS,
    "TIMETABLE",
    "TIMETABLE.SYS",
  ]);
  for (const page of PAGES) {
    const extra = textNodes(site.pages[page]).filter((t) => !allowed.has(t));
    assert.deepEqual(extra, [], page);
  }
});

test("all pages: internal links are relative and resolve inside the site (RF4)", async () => {
  for (const { page, name, html } of OPEN_AND_LOCKED) {
    const refs = [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(refs.length > 0);
    for (const ref of refs.filter((r) => !/^https:\/\//.test(r))) {
      assert.ok(!ref.startsWith("/"), `${name}: ${ref} must be relative`);
      assert.ok(!/^[a-z]+:/i.test(ref), `${name}: unexpected scheme in ${ref}`);
      const target = resolve(dirname(join(site.outDir, PAGE_FILES[page])), ref);
      assert.ok(!relative(site.outDir, target).startsWith(`..${sep}`), `${name}: ${ref} leaves the site`);
      const file = ref.endsWith("/") || ref === "" ? join(target, "index.html") : target;
      await stat(file).catch(() => assert.fail(`${name}: ${ref} -> ${file} does not exist`));
    }
  }
});

test("all pages: no Discord invite URL in any built file", async () => {
  for (const file of await deployedAndOpenedFiles()) {
    if (file.endsWith(".png")) continue;
    const body = await readFile(file, "utf8");
    assert.doesNotMatch(body, /discord\.gg|discord\.com\/invite/i, file);
  }
});

// ---------------------------------------------------------------- styles and assets

test("css: every color in HTML, CSS and inline SVG is a palette color", async () => {
  const allowed = await allowedColors();
  for (const file of await deployedAndOpenedFiles()) {
    if (!/\.(html|css)$/.test(file)) continue;
    // The template is the opened deck's theme, not this page: rewind.test.mjs checks its colors.
    const body = (await readFile(file, "utf8")).replace(/<template>[\s\S]*?<\/template>/, "");
    assert.deepEqual(disallowedHex(body, allowed), [], file);
    assert.deepEqual(colorRuleViolations(body), [], file);
  }
});

test("css: prefers-reduced-motion turns the animation off", async () => {
  const css = await site.read("assets/styles.css");
  const block = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?\}\s*)\}/);
  assert.ok(block, "reduced-motion block present");
  assert.match(block[1], /animation:\s*none/);
  assert.match(css, /animation-fill-mode:\s*backwards|animation:[^;]*\bbackwards\b/);

  // animate-main-crt D8: one rule stops every CRT animation and the backdrop. The block ends the file,
  // so it wins over every rule of the same specificity.
  const selectors = block[1].slice(0, block[1].indexOf("{")).split(",").map((s) => s.trim());
  const STOPPED = [
    ".boot",
    ".term-text",
    ".term-typed::after",
    ".seg-on",
    ".progress-value::after",
    ".led-activity",
    ".crt-screen::before",
    ".crt-screen::after",
    ".floor-row",
    ".dots::before",
    ".dots::after",
  ];
  for (const s of STOPPED) assert.ok(selectors.includes(s), `reduced-motion rule covers ${s}`);
  assert.equal(css.slice(block.index + block[0].length).trim(), "", "the reduced-motion block ends the file");
});

test("css: only idle CRT motion and the backdrop loop (animate-main-crt D6)", async () => {
  const rules = cssRules(await site.read("assets/styles.css"));
  const looping = rules.filter((r) => /\binfinite\b/.test(r.body)).map((r) => r.selector);
  const allowed = [".floor-row", ".dots::before, .dots::after", ".progress-value::after", ".led-activity", ".crt-screen::after"];
  assert.deepEqual(looping.filter((s) => !allowed.includes(s)), [], "infinite only on the backdrop and the idle CRT");
  for (const s of allowed.slice(2)) assert.ok(looping.includes(s), `${s} loops after the boot`);
  for (const s of [".boot", ".term-text", ".term-typed::after", ".seg-on", ".crt-screen::before"]) {
    const own = rules.filter((r) => r.selector === s);
    assert.ok(own.length > 0, `${s} rule present`);
    for (const r of own) assert.doesNotMatch(r.body, /\binfinite\b/, `${s} runs once (the boot does not restart)`);
  }
});

/**
 * animate-main-crt D7: the most times a blinking element turns on in any 1s window. stops are
 * [{ pct, value }] in percent order and the on value is the 0% one; three cycles are laid out.
 */
function maxOnsPerSecond(stops, periodMs) {
  const on = stops[0].value;
  const perCycle = [];
  if (stops.at(-1).value !== on) perCycle.push(0); // the last cycle ended off, so 0ms turns it on again
  for (let i = 1; i < stops.length; i += 1) {
    if (stops[i].value === on && stops[i - 1].value !== on) perCycle.push((stops[i].pct / 100) * periodMs);
  }
  // The page opens with the element on at 0ms; a Set counts that once.
  const times = [...new Set([0, ...[0, 1, 2].flatMap((c) => perCycle.map((t) => t + c * periodMs))])].sort((a, b) => a - b);
  return Math.max(...times.map((t) => times.filter((u) => u >= t && u < t + 1000).length));
}

test("css: blinking stays at three times a second or less (animate-main-crt D7)", async () => {
  const css = await site.read("assets/styles.css");
  const rules = cssRules(css);
  const frames = keyframesOf(css);

  // Keyframes that loop: named by a rule whose selector is, or extends (.floor-row-3), one of an infinite rule.
  const loopSelectors = rules.filter((r) => /\binfinite\b/.test(r.body)).flatMap((r) => r.selector.split(",").map((s) => s.trim()));
  const loops = (selector) =>
    selector.split(",").some((part) => loopSelectors.some((l) => part.trim() === l || part.trim().startsWith(`${l}-`)));
  const runs = new Map(); // keyframes name → declarations of the rules that run it
  for (const r of rules.filter((rule) => loops(rule.selector))) {
    const decls = declarationsOf(r.body);
    const names = ["animation", "animation-name"].flatMap((p) => decls.get(p)?.split(/[\s,]+/) ?? []).filter((t) => frames.has(t));
    for (const name of names) runs.set(name, [...(runs.get(name) ?? []), decls]);
  }
  assert.ok(runs.has("floor-row-0") && runs.has("dots-near"), "the backdrop keyframes count as looping");

  // Blinking: a property other than transform takes different values across the stops.
  const changing = ({ stops }) => {
    const props = new Set(stops.flatMap((s) => [...s.decls.keys()]));
    return [...props].filter((p) => p !== "transform" && new Set(stops.map((s) => s.decls.get(p)?.toUpperCase())).size > 1);
  };
  const blinking = [...runs.keys()].filter((name) => changing(frames.get(name)).length > 0).sort();
  assert.deepEqual(blinking, ["cursor-blink", "led-activity"], "only the cursor and the activity LED blink");

  const most = {};
  for (const name of blinking) {
    const kf = frames.get(name);
    const [prop, ...more] = changing(kf);
    assert.deepEqual(more, [], `@keyframes ${name} blinks one property`);
    assert.ok(kf.stops.every((s) => /^[\d.]+%$/.test(s.stop)), `@keyframes ${name} writes every stop in percent`);
    const stops = kf.stops
      .map((s) => ({ pct: parseFloat(s.stop), value: s.decls.get(prop)?.toUpperCase() }))
      .sort((a, b) => a.pct - b.pct);
    assert.equal(stops[0].pct, 0, `@keyframes ${name} has 0%`);
    assert.equal(stops.at(-1).pct, 100, `@keyframes ${name} has 100%`);
    for (const decls of runs.get(name)) {
      assert.match(decls.get("animation-timing-function") ?? decls.get("animation") ?? "", /\bstep-end\b/, `${name} runs step-end`);
      const period = timeMs(decls.get("animation-duration") ?? decls.get("animation") ?? "");
      most[name] = Math.max(most[name] ?? 0, maxOnsPerSecond(stops, period));
    }
    assert.ok(most[name] <= 3, `${name} turns on ${most[name]} times in a 1s window (limit 3)`);
  }
  assert.deepEqual(most, { "cursor-blink": 1, "led-activity": 2 }, "D7's worked numbers");
});

test("css: CRT typing, caret and scan band (animate-main-crt D3, D4, D6, D9)", async () => {
  const css = await site.read("assets/styles.css");
  const rules = cssRules(css);
  const frames = keyframesOf(css);
  const has = (selector, expected) => {
    const decls = declarations(rules, selector);
    for (const [prop, value] of Object.entries(expected)) {
      assert.equal(decls.get(prop), value, `${selector} { ${prop}: ${value} }`);
    }
    return decls;
  };
  const stop = (name, at) => {
    assert.ok(frames.has(name), `@keyframes ${name} present`);
    const found = frames.get(name).stops.find((s) => s.stop === at);
    assert.ok(found, `@keyframes ${name} has ${at}`);
    return Object.fromEntries(found.decls);
  };

  // D3: the inner span is clipped one character per step; the caret rides on the outer line.
  has(".term-typed", { position: "relative", "align-self": "flex-start" });
  const typing = {
    "animation-duration": "var(--boot-duration)",
    "animation-timing-function": "steps(var(--boot-steps), end)",
    "animation-delay": "var(--boot-delay)",
  };
  has(".term-text", { display: "inline-block", "animation-name": "type-in", ...typing, "animation-fill-mode": "backwards" });
  const caret = has(".term-typed::after", { opacity: "0", position: "absolute", "animation-name": "caret-run", ...typing });
  assert.ok(!caret.has("animation-fill-mode"), "the caret has no fill mode, so it is hidden before and after typing");
  assert.deepEqual(stop("type-in", "from"), { "clip-path": "inset(0 100% 0 0)" });
  assert.deepEqual(stop("type-in", "to"), { "clip-path": "inset(0 0 0 0)" });
  assert.deepEqual(stop("caret-run", "from"), { left: "0", opacity: "1" });
  assert.deepEqual(stop("caret-run", "to"), { left: "100%", opacity: "1" });
  const gap = declarations(rules, ".term-gap");
  assert.ok(gap.has("margin-top") && !gap.has("padding-top"), ".term-gap spaces with margin-top, so the caret stays line high");

  // D4: the screen clips and stacks its own overlays; the power-on cover opens from a thin line.
  has(".crt-screen", { position: "relative", overflow: "hidden", isolation: "isolate" });
  has(".crt-screen::before", { inset: "0", "z-index": "2", opacity: "0", animation: "crt-power-on 450ms ease-out" });
  assert.deepEqual(stop("crt-power-on", "0%"), { opacity: "1", transform: "scaleY(0.02)" });
  assert.deepEqual(stop("crt-power-on", "40%"), { opacity: "0.6", transform: "scaleY(1)" });
  assert.deepEqual(stop("crt-power-on", "100%"), { opacity: "0", transform: "scaleY(1)" });

  // D5: the progress row and 70% fade in on their delay; filled segments look empty until their turn.
  has(".boot", {
    "animation-name": "boot-in",
    "animation-duration": "100ms",
    "animation-timing-function": "steps(2, end)",
    "animation-delay": "var(--boot-delay)",
    "animation-fill-mode": "backwards",
  });
  has(".seg-on", {
    "animation-name": "seg-fill",
    "animation-duration": "100ms",
    "animation-timing-function": "step-end",
    "animation-delay": "var(--boot-delay)",
    "animation-fill-mode": "backwards",
  });
  const emptySegment = { "background-color": "#103924", "box-shadow": "inset 0 0 0 1px #38754D" };
  assert.deepEqual(stop("seg-fill", "from"), emptySegment);
  assert.deepEqual(stop("seg-fill", "to"), emptySegment);

  // D6: the scan band starts just above the screen and rolls to just below it; the screen clips it.
  const band = has(".crt-screen::after", { "z-index": "1", opacity: "0" });
  const h = Number(band.get("height")?.match(/^([\d.]+)%$/)?.[1]);
  assert.ok(h > 0, ".crt-screen::after height is a percentage of the screen");
  assert.equal(band.get("top"), `-${h}%`, "the band starts one band height above the screen");
  assert.equal(stop("crt-scan", "from").transform, "translateY(0)");
  assert.equal(stop("crt-scan", "to").transform, `translateY(${((100 + h) / h) * 100}%)`, "the band ends just below the screen");
  assert.equal(stop("crt-scan", "from").opacity, stop("crt-scan", "to").opacity, "the band does not flicker");

  // D9: no var() inside @keyframes (Safari), and no animation rules from 900px.
  assert.ok(frames.size > 0, "@keyframes found");
  for (const [name, { inside }] of frames) assert.doesNotMatch(inside, /var\(/, `@keyframes ${name} has no var()`);
  assert.doesNotMatch(splitMedia(css, "(min-width: 900px)").inside, /\banimation/, "no animation rules from 900px");
});

test("css: backdrop loops without a seam", async () => {
  const html = site.pages.main;
  const css = await site.read("assets/styles.css");
  const rules = cssRules(css);

  // Floor rows (animate-backdrop D2, D3): row k ends one cycle where row k-1 began.
  const rows = [...html.matchAll(/class="floor-row floor-row-(\d+)" d="M0 ([\d.]+)H1080"/g)];
  assert.deepEqual(rows.map((m) => Number(m[1])), Array.from({ length: 13 }, (_, k) => k), "13 floor rows");
  const y = rows.map((m) => Number(m[2]));

  const d = [];
  for (const m of css.matchAll(/@keyframes floor-row-(\d+)\s*\{\s*to\s*\{\s*transform:\s*translateY\(([\d.]+)px\);\s*\}\s*\}/g)) {
    assert.equal(d[Number(m[1])], undefined, `one @keyframes floor-row-${m[1]}`);
    d[Number(m[1])] = Number(m[2]);
  }
  for (let k = 0; k < 13; k += 1) {
    assert.equal(typeof d[k], "number", `@keyframes floor-row-${k} moves by translateY(<n>px)`);
    const own = rules.filter((r) => r.selector === `.floor-row-${k}`).map((r) => r.body.trim());
    assert.deepEqual(own, [`animation-name: floor-row-${k};`], `.floor-row-${k} names its keyframes`);
  }
  for (let k = 1; k < 13; k += 1) {
    assert.ok(Math.abs(y[k] + d[k] - y[k - 1]) < 0.001, `row ${k} ends at row ${k - 1}: ${y[k]} + ${d[k]} vs ${y[k - 1]}`);
    const ratio = y[k - 1] / y[k];
    assert.ok(ratio > 1.39 && ratio < 1.41, `rows ${k - 1}/${k} keep the 1.4 ratio the curve assumes (${ratio})`);
  }
  assert.ok(y[0] + d[0] > 540, "row 0 leaves the floor at the end of a cycle");

  const shared = rules.filter((r) => r.selector === ".floor-row").map((r) => r.body).join("");
  assert.match(shared, /animation-duration:\s*2s;/);
  assert.match(shared, /animation-timing-function:\s*cubic-bezier\(0\.333,\s*0\.28,\s*0\.667,\s*0\.607\);/);
  assert.match(shared, /animation-iteration-count:\s*infinite;/);

  // Dot layers (animate-backdrop D1, D5): one loop moves a whole number of tiles below and above 900px,
  // both layers keep drifting at a constant speed, the near layer faster than the far one.
  const desktop = splitMedia(css, "(min-width: 900px)");
  const narrowRules = cssRules(desktop.outside);
  const wideRules = cssRules(desktop.inside);
  const common = narrowRules
    .filter((r) => r.selector === ".dots::before, .dots::after")
    .map((r) => r.body)
    .join("");
  assert.match(common, /animation-timing-function:\s*linear;/, "dots drift at a constant speed");
  assert.match(common, /animation-iteration-count:\s*infinite;/, "dots never stop");
  const LAYERS = [
    { el: ".dots::after", keyframes: "dots-near", tiles: ["48px 48px", "64px 64px"], speed: 2 },
    { el: ".dots::before", keyframes: "dots-far", tiles: ["72px 72px", "96px 96px"], speed: 4 / 3 },
  ];
  for (const layer of LAYERS) {
    const tile = (list) =>
      list
        .filter((r) => r.selector === layer.el)
        .map((r) => r.body.match(/background-size:\s*([^;]+);/)?.[1].trim())
        .filter(Boolean);
    assert.deepEqual(tile(narrowRules), [layer.tiles[0]], `${layer.el} tile below 900px`);
    assert.deepEqual(tile(wideRules), [layer.tiles[1]], `${layer.el} tile from 900px`);

    const kf = css.match(
      new RegExp(`@keyframes ${layer.keyframes}\\s*\\{\\s*to\\s*\\{\\s*transform:\\s*translate3d\\(0,\\s*-(\\d+)px,\\s*0\\);\\s*\\}\\s*\\}`),
    );
    assert.ok(kf, `@keyframes ${layer.keyframes} moves up by translate3d(0, -<n>px, 0)`);
    const shift = Number(kf[1]);
    for (const t of layer.tiles) {
      assert.equal(shift % parseInt(t, 10), 0, `${layer.keyframes} ${shift}px is a whole number of ${t} tiles`);
    }
    const own = narrowRules.filter((r) => r.selector === layer.el).map((r) => r.body).join("");
    assert.match(own, new RegExp(`animation-name:\\s*${layer.keyframes};`), `${layer.el} runs ${layer.keyframes}`);
    assert.match(own, new RegExp(`bottom:\\s*-${shift}px;`), `${layer.el} reaches ${shift}px below the screen`);
    assert.doesNotMatch(own, /animation(?:-iteration-count|-timing-function)?:/, `${layer.el} keeps the shared loop and curve`);
    const duration = own.match(/animation-duration:\s*([\d.]+)s;/);
    assert.ok(duration, `${layer.el} sets animation-duration in seconds`);
    const speed = shift / Number(duration[1]);
    assert.ok(Math.abs(speed - layer.speed) < 0.01, `${layer.el} drifts ${layer.speed.toFixed(2)}px/s (D1), got ${speed}`);
  }
});

test("css: title rules use Galmuri7 at whole-pixel sizes (replace-logo-and-title-font D5)", async () => {
  const css = await readFile(repoPath("src/styles.css"), "utf8");
  const rules = cssRules(css);
  const TITLE_CLASSES = ["lock-mark", "date", "time-venue", "banner", "page-title", "card-name"];
  const DISPLAY = /font-family:\s*var\(--font-display\)/;

  const root = rules.filter((r) => r.selector === ":root").map((r) => r.body).join("");
  assert.match(root, /--font-display:\s*"Galmuri7"/, "--font-display starts with Galmuri7");

  const desktop = splitMedia(css, "(min-width: 900px)");
  const narrow = cssRules(desktop.outside);
  for (const cls of TITLE_CLASSES) {
    assert.ok(
      narrow.some((r) => r.selector === `.${cls}` && DISPLAY.test(r.body)),
      `.${cls} uses var(--font-display)`,
    );
  }
  assert.ok(
    cssRules(desktop.inside).some((r) => r.selector === ".page-subtitle" && DISPLAY.test(r.body)),
    ".page-subtitle from 900px uses var(--font-display)",
  );

  // Every rule whose selector ends in a title class, or that sets the display font, in any @media.
  const endsInTitleClass = (selector) =>
    selector.split(",").some((part) => TITLE_CLASSES.includes(part.trim().match(/\.([\w-]+)$/)?.[1]));
  const targets = rules.filter((r) => endsInTitleClass(r.selector) || /var\(--font-display\)/.test(r.body));
  assert.ok(targets.length > TITLE_CLASSES.length, "title rules found in and outside @media");
  for (const { selector, body } of targets) {
    for (const [, prop, raw] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)) {
      const value = raw.trim();
      if (prop === "font-size") {
        const px = value.match(/^(\d+)px$/);
        assert.ok(px && Number(px[1]) % 8 === 0, `${selector} font-size ${value} is a multiple of 8px`);
      } else if (prop === "line-height") {
        assert.match(value, /^\d+px$/, `${selector} line-height ${value} is whole px`);
      } else if (prop === "font-weight") {
        assert.equal(value, "400", `${selector} font-weight`);
      } else if (prop === "letter-spacing") {
        assert.match(value, /^(?:0|\d+px)$/, `${selector} letter-spacing ${value} is 0 or whole px`);
      }
    }
  }
});

test("css: lineup photos are square and keep their own colors (publish-lineup D5)", async () => {
  const rules = cssRules(await site.read("assets/styles.css"));
  const own = (selector) => rules.filter((r) => r.selector === selector).map((r) => r.body).join("");
  assert.match(own(".card-photo"), /aspect-ratio:\s*1;/);
  assert.match(own(".card-photo"), /object-fit:\s*cover;/);
  assert.match(own(".card-initial"), /font-family:\s*var\(--font-display\)/, "the stand-in letter is in the title font");
  for (const { selector, body } of rules) {
    assert.doesNotMatch(body, /(?:^|[\s;])(?:backdrop-filter|filter|image-rendering|mix-blend-mode)\s*:/, selector);
  }
});

test("assets: og-image.png in the build is a 1200x630 PNG", async () => {
  const info = pngInfo(await readFile(join(site.outDir, "assets/og-image.png")));
  assert.equal(info.signature, true);
  assert.deepEqual([info.width, info.height], [1200, 630]);
});

// ---------------------------------------------------------------- real content

test("content: the real program.json passes validation", async () => {
  const program = JSON.parse(await readFile(repoPath("content/program.json"), "utf8"));
  assert.deepEqual(validateProgram(program, event), []);
});

/**
 * publish-lineup D6: builds a program.json and checks that the lineup page shows exactly its acts, and that
 * the photos folder next to it holds exactly the photos they use. Only published photos may be in the repository.
 */
async function checkLineup(programPath) {
  const { lineup } = JSON.parse(await readFile(programPath, "utf8"));
  const photos = lineup.filter((act) => "photo" in act).map((act) => act.photo);
  assert.deepEqual(await photoFiles(join(dirname(programPath), "photos")), photos.sort(), "photos/ holds the lineup's photos only");

  const built = await buildInto(build, { eventPath, programPath });
  try {
    const names = [...built.pages.lineup.matchAll(/<p class="card-name">([^<]*)<\/p>/g)].map((m) => decodeEntities(m[1]));
    assert.deepEqual(names, lineup.map((act) => act.name.trim()));
    assert.equal(built.pages.lineup.match(/<img class="card-photo"/g)?.length ?? 0, photos.length);
    assert.equal(pageText(built.pages.lineup).includes("ACCESS LOCKED"), lineup.length === 0);
  } finally {
    await built.cleanup();
  }
}

test("content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6)", async () => {
  await checkLineup(repoPath("content/program.json"));
});

test("content: an emptied lineup without a photos folder builds and locks again (publish-lineup RF5)", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ilpak-empty-"));
  try {
    const programPath = join(dir, "program.json");
    await writeFile(programPath, JSON.stringify({ lineup: [], timetable: [] }));
    await checkLineup(programPath);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

/**
 * publish-timetable: builds a program.json and checks that the timetable page shows exactly its sessions,
 * or the lock when it has none. The sessions are read from the file, so a new title needs no change here.
 */
async function checkTimetable(programPath) {
  const { timetable } = JSON.parse(await readFile(programPath, "utf8"));
  const stageIds = event.stages.map((stage) => stage.id);
  const byStart = (a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  const line = ({ start, end, title, name = "" }) => `${start}–${end} ${title} ${name}`.replace(/\s+/g, " ").trim();

  const built = await buildInto(build, { eventPath, programPath });
  try {
    const html = built.pages.timetable;
    const shown = pageText(html);
    assert.equal(shown.includes("ACCESS LOCKED"), timetable.length === 0, "locked only while there is no session");
    assert.doesNotMatch(html, /rewind/i, "the timetable page does not mention /rewind/");
    if (timetable.length === 0) {
      assert.doesNotMatch(html, /<table\b|class="tt-list"/);
      assert.doesNotMatch(shown, TIME_RANGE);
      return;
    }
    const starts = [...new Set(timetable.map((item) => item.start))].sort();
    assert.deepEqual(
      tableRows(html),
      starts.map((start) => [
        start,
        ...stageIds.map((id) => timetable.filter((item) => item.start === start && item.stage === id).map(line).join(" ")),
      ]),
      "table: one row per start time, one cell per stage",
    );
    assert.deepEqual(
      listItems(html),
      [...timetable]
        .sort((a, b) => byStart(a, b) || stageIds.indexOf(a.stage) - stageIds.indexOf(b.stage))
        .map((item) => `${STAGE_LABELS[stageIds.indexOf(item.stage)]} ${line(item)}`),
      "narrow-screen list: start order, then stage order",
    );
  } finally {
    await built.cleanup();
  }
}

test("content: the timetable page shows the real timetable and nothing else (publish-timetable)", async () => {
  await checkTimetable(repoPath("content/program.json"));
});

test("content: the timetable check holds for a published and for an emptied timetable (publish-timetable)", async () => {
  for (const name of ["program-full.json", "program-locked.json"]) await checkTimetable(repoPath("tests/fixtures", name));
});

test("content: the README's program.json example is valid and shows a photo (publish-lineup D7)", async () => {
  const readme = await readFile(repoPath("content/README.md"), "utf8");
  const example = JSON.parse(readme.match(/```json\s*([\s\S]*?)```/)[1]);
  assert.deepEqual(validateProgram(example, event), []);
  assert.ok(example.lineup.some((act) => "photo" in act), "one act with a photo");
  assert.ok(example.lineup.some((act) => !("stage" in act)), "one act without a stage");
});
