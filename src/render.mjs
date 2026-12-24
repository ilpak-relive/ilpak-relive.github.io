// Page templates for the event site (design D1, D3, D5–D8, D10–D12).
// Each render* function takes ctx = { root, pageUrl, siteUrl, stages, lineup, timetable,
// lineupLocked, timetableLocked, svgs } and returns a whole HTML document as a string.
// renderRewind also takes rewindScript, deckTheme, deckFile and deckSha256; renderSiteLock siteLockScript.
// Fixed copy lives here as constants; everything that comes from content/ goes through escapeHtml.

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapes text for use in HTML text and in quoted attribute values. */
export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

const EVENT_NAME = "ILPAK Re:LIVE 2026";
/** Each event page's title; its password screen carries the same one (lock-event-site D4). */
export const PAGE_TITLES = {
  main: EVENT_NAME,
  lineup: `LINEUP // ${EVENT_NAME}`,
  timetable: `TIMETABLE // ${EVENT_NAME}`,
};
const DATE = "2026.12.27 SUN";
const EVENT_LINE = "2026.12.27 SUN // 19:00 KST // DISCORD";
const OG_DESCRIPTION = "2026.12.27 SUN 19:00 KST // ONLINE ON DISCORD";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap";

export const GALMURI_CSS_URL = "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css";

const NAV = [
  { key: "main", label: "00_MAIN", path: "" },
  { key: "lineup", label: "01_LINEUP", path: "lineup/" },
  { key: "timetable", label: "02_TIMETABLE", path: "timetable/" },
];

const TERMINAL = [
  { text: "ILPAK_OS v2026.12", tone: "term-primary" },
  { text: "> SYSTEM REBOOT...", tone: "" },
  { text: "> MOUNTING 2026 ARCHIVE...", tone: "" },
  { text: "> BRAINROT.DAT: LOADED", tone: "term-primary" },
  { text: "> POLITICAL_FILTER: DISABLED", tone: "term-variant" },
  { text: "> SANITY_CHECK: FAILED", tone: "term-primary" },
  { text: "RESTORING ANNUAL LORE...", tone: "term-variant term-gap" },
];
const PROGRESS_FILLED = 7;
const PROGRESS_SEGMENTS = 10;

// animate-main-crt D2: the CRT boot schedule in ms. Typing starts once the power-on (450ms) is over.
const BOOT = { startMs: 500, charMs: 18, lineGapMs: 100, stepMs: 100 };

const ARCHIVE_FILES = ["RAMGAK_ERR.LOG", "DR_HASSIUM.PHD", "ROOT_NOMAT.EXE"];
const DESKTOP_FILES = [
  "dfs.exe",
  "NCMBAE.DAT",
  "JEUNGKAL.SYS",
  "OSHI_LIST.JSON",
  "GRADUATION_DENIED.LOG",
  "XX_MIN_LATER.LOL",
];

// ------------------------------------------------------------------ shared pieces

function link(ctx, path) {
  // D12: relative links only. The main page links to itself as "./".
  return `${ctx.root}${path}` || "./";
}

function head(ctx, title) {
  const esc = escapeHtml;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(OG_DESCRIPTION)}">
<meta property="og:url" content="${esc(ctx.pageUrl)}">
<meta property="og:image" content="${esc(`${ctx.siteUrl}assets/og-image.png`)}">
<link rel="icon" type="image/svg+xml" href="${esc(`${ctx.root}assets/favicon.svg`)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(FONTS_URL)}">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="${esc(GALMURI_CSS_URL)}">
<link rel="stylesheet" href="${esc(`${ctx.root}assets/styles.css`)}">
</head>`;
}

function backdrop(ctx) {
  return `<div class="dots" aria-hidden="true"></div>
<div class="floor" aria-hidden="true">${ctx.svgs.grid}</div>
<div class="frame" aria-hidden="true"><span class="frame-corner frame-tl"></span><span class="frame-corner frame-tr"></span><span class="frame-corner frame-bl"></span><span class="frame-corner frame-br"></span></div>`;
}

function masthead(ctx, current) {
  const links = NAV.map(({ key, label, path }) => {
    const currentAttr = key === current ? ' aria-current="page"' : "";
    return `<a href="${escapeHtml(link(ctx, path))}"${currentAttr}>${label}</a>`;
  }).join("");
  return `<div class="masthead">
<header class="site-header"><span>ILPAK PRESENTS</span><span>TEASER_01 // REBOOT</span></header>
<nav class="site-nav">${links}</nav>
</div>`;
}

function footer() {
  return `<footer class="site-footer"><p class="footer-copy">NO GRADUATION FROM ILPAK.</p><p class="footer-meta">${EVENT_LINE}</p></footer>`;
}

function page(ctx, { key, title, body }) {
  return `<!DOCTYPE html>
<html lang="en">
${head(ctx, title)}
<body class="page page-${key}">
${backdrop(ctx)}
<div class="shell">
${masthead(ctx, key)}
<main class="content content-${key}">
${body}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/** An OS window: title bar with a close mark, then a body. */
function osWindow({ tag = "div", className, href, title, body, bodyClass = "window-body" }) {
  const hrefAttr = href === undefined ? "" : ` href="${escapeHtml(href)}"`;
  return `<${tag} class="window ${className}"${hrefAttr}>
<div class="window-bar"><span class="window-title">${title}</span><span class="window-close" aria-hidden="true">×</span></div>
<div class="${bodyClass}">${body}</div>
</${tag}>`;
}

function lockBody(mark, label) {
  return `<p class="lock-mark">${mark}</p><p class="lock-label">${label}</p>`;
}

function stageLabel(stage) {
  return `${escapeHtml(stage.id)} // ${escapeHtml(stage.channel)}`;
}

function stageIndex(ctx, id) {
  return ctx.stages.findIndex((s) => s.id === id);
}

function toneClass(index) {
  return `stage-tone-${index % 2}`;
}

function stageLabels(ctx, extraClass = "") {
  const labels = ctx.stages
    .map((stage, i) => `<span class="stage-label ${toneClass(i)}">${stageLabel(stage)}</span>`)
    .join("");
  return `<div class="stage-labels${extraClass ? ` ${extraClass}` : ""}">${labels}</div>`;
}

function pageHead(title, subtitle) {
  const sub = subtitle ? `<p class="page-subtitle">${subtitle}</p>` : "";
  return `<section class="page-head"><h1 class="page-title">${title}</h1>${sub}</section>`;
}

function timeRange(item) {
  return `${escapeHtml(item.start)}–${escapeHtml(item.end)}`;
}

// ------------------------------------------------------------------ main page

/**
 * animate-main-crt D2: when each part of the CRT boot starts, in whole ms. Each line types one
 * character per step; the progress row comes after the last line, then one segment per step, then 70%.
 */
function bootTimeline(lines = TERMINAL, filled = PROGRESS_FILLED) {
  let next = BOOT.startMs;
  const timed = lines.map(({ text }) => {
    const steps = [...text].length;
    const line = { delay: next, steps, duration: steps * BOOT.charMs };
    next = line.delay + line.duration + BOOT.lineGapMs;
    return line;
  });
  const progress = next;
  const segments = Array.from({ length: filled }, (_, i) => progress + (i + 1) * BOOT.stepMs);
  const value = (segments.at(-1) ?? progress) + BOOT.stepMs;
  return { lines: timed, progress, segments, value };
}

/** `{ delay, steps, duration }` → ` style="--boot-delay: …ms; --boot-steps: …; --boot-duration: …ms"` (keys present only). */
function bootStyle({ delay, steps, duration }) {
  const vars = [];
  if (delay !== undefined) vars.push(`--boot-delay: ${delay}ms`);
  if (steps !== undefined) vars.push(`--boot-steps: ${steps}`);
  if (duration !== undefined) vars.push(`--boot-duration: ${duration}ms`);
  return ` style="${vars.join("; ")}"`;
}

function terminal() {
  const boot = bootTimeline();
  const lines = TERMINAL.map(
    ({ text, tone }, i) =>
      `<p class="term ${tone ? `${tone} ` : ""}term-typed"${bootStyle(boot.lines[i])}><span class="term-text">${escapeHtml(text)}</span></p>`,
  ).join("\n");
  const segments = Array.from({ length: PROGRESS_SEGMENTS }, (_, i) =>
    i < PROGRESS_FILLED
      ? `<span class="seg seg-on"${bootStyle({ delay: boot.segments[i] })}></span>`
      : '<span class="seg seg-off"></span>',
  ).join("");
  const progress = `<div class="progress boot"${bootStyle({ delay: boot.progress })}><div class="progress-bar" role="progressbar" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100">${segments}</div><span class="term progress-value boot"${bootStyle({ delay: boot.value })}>70%</span></div>`;
  return `${lines}\n${progress}`;
}

function keyboard() {
  const key = (span = 1) => `<span class="key${span > 1 ? ` key-${span}` : ""}"></span>`;
  const row = (keys, extra = "") => `<div class="kb-row${extra}">${keys.map(key).join("")}</div>`;
  return `<div class="keyboard" aria-hidden="true">${[
    row(Array(12).fill(1)),
    row([2, 1, 1, 1, 1, 1, 1, 1, 1, 2], " kb-row-mid"),
    row([2, 1, 6, 1, 2]),
  ].join("")}</div>`;
}

function computer() {
  return `<div class="computer">
<div class="crt">
<div class="crt-bezel"><div class="crt-screen">
${terminal()}
</div></div>
<div class="crt-leds" aria-hidden="true"><span class="led led-activity"></span><span class="led led-on"></span></div>
</div>
<div class="crt-neck" aria-hidden="true"></div>
<div class="crt-base" aria-hidden="true"></div>
${keyboard()}
</div>`;
}

function archiveWindow() {
  const files = ARCHIVE_FILES.map((f) => `<li><span class="checkbox" aria-hidden="true"></span>${f}</li>`).join("");
  return osWindow({
    className: "window-archive",
    title: "2026_ARCHIVE",
    body: `<ul class="file-list">${files}</ul><p class="window-foot">3 FILES // RESTRICTED</p>`,
  });
}

function mainLineupWindow(ctx) {
  if (ctx.lineupLocked) {
    return osWindow({
      className: "window-lineup",
      title: "LINEUP.EXE",
      body: lockBody("[???]", "ACCESS LOCKED"),
      bodyClass: "window-body window-body-center",
    });
  }
  return osWindow({
    tag: "a",
    className: "window-lineup window-link",
    href: link(ctx, "lineup/"),
    title: "LINEUP.EXE",
    body: lockBody(`[${ctx.lineup.length} ACTS]`, "ACCESS GRANTED"),
    bodyClass: "window-body window-body-center",
  });
}

function desktopFiles(ctx) {
  const icon = (name, svg) => `<span class="icon icon-${name}">${svg}</span>`;
  const files = DESKTOP_FILES.map(
    (f) => `<li class="file">${icon("file", ctx.svgs.file)}<span class="file-name">${f}</span></li>`,
  ).join("\n");
  return `<ul class="files">
${files}
<li class="file">${icon("mascot", ctx.svgs.mascot)}<span class="file-name">CHIIKAWA.BMP</span></li>
<li class="file file-cursor" aria-hidden="true">${icon("cursor", ctx.svgs.cursor)}</li>
</ul>`;
}

export function renderMain(ctx) {
  const body = `<div class="col-left">
<div class="brand">
<p class="slogan">BEYOND THE GROUP CHAT</p>
<h1 class="wordmark"><span class="sr-only">${EVENT_NAME}</span>${ctx.svgs.wordmark}</h1>
<p class="subtitle">YEAR-END REUNION FESTIVAL</p>
</div>
<div class="date-block">
<p class="date" data-check="date">${DATE}</p>
<p class="time-venue"><span data-check="time">19:00 KST //</span> <span data-check="venue">ONLINE ON DISCORD</span></p>
<p class="invite">INVITE LINK: CHECK THE GROUP CHAT</p>
</div>
<div class="banner"><p>MORE INFO COMING SOON</p></div>
</div>
<div class="col-right">
${computer()}
<div class="windows">
${archiveWindow()}
${mainLineupWindow(ctx)}
</div>
${desktopFiles(ctx)}
</div>`;
  return page(ctx, { key: "main", title: PAGE_TITLES.main, body });
}

// ------------------------------------------------------------------ lineup page

/** publish-lineup D5: the act's photo, or the first letter of the name. The name follows as text, so neither is read out. */
function cardPhoto(act) {
  if (act.photoUrl) {
    return `<img class="card-photo" src="${escapeHtml(act.photoUrl)}" alt="" width="256" height="256">`;
  }
  const [initial] = act.name;
  return `<p class="card-photo card-initial" aria-hidden="true">${escapeHtml(initial.toUpperCase())}</p>`;
}

/** Stages are the timetable's to tell, so an act's stage stays off its card (hide-lineup-stages). */
function lineupCard(act) {
  return `<li class="card">
<div class="window-bar"><span class="window-title">${escapeHtml(act.file ?? act.name)}</span></div>
${cardPhoto(act)}
<div class="card-body"><p class="card-name">${escapeHtml(act.name)}</p></div>
</li>`;
}

export function renderLineup(ctx) {
  const main = ctx.lineupLocked
    ? osWindow({
        className: "window-lock",
        title: "LINEUP.EXE",
        body: lockBody("[???]", "ACCESS LOCKED"),
        bodyClass: "window-body window-body-center",
      })
    : `<ul class="lineup-grid">\n${ctx.lineup.map(lineupCard).join("\n")}\n</ul>`;
  const body = `${pageHead("ARTIST LINEUP")}
${main}`;
  return page(ctx, { key: "lineup", title: PAGE_TITLES.lineup, body });
}

// ------------------------------------------------------------------ timetable page

function slot(item) {
  const name = item.name === undefined ? "" : `<p class="tt-name">${escapeHtml(item.name)}</p>`;
  return `<div class="tt-slot"><p class="tt-range">${timeRange(item)}</p><p class="tt-title">${escapeHtml(item.title)}</p>${name}</div>`;
}

/** D3: one row per distinct start (HH:MM string order); each stage cell stacks its items in file order. */
function timetableRows(ctx) {
  const starts = [...new Set(ctx.timetable.map((item) => item.start))].sort();
  return starts.map((start) => ({
    start,
    cells: ctx.stages.map((stage) => ctx.timetable.filter((item) => item.start === start && item.stage === stage.id)),
  }));
}

/** D3: narrow-screen list, start order, then event.json stage order, then file order. */
function timetableList(ctx) {
  return ctx.timetable
    .map((item, order) => ({ item, order, stage: stageIndex(ctx, item.stage) }))
    .sort((a, b) => (a.item.start < b.item.start ? -1 : a.item.start > b.item.start ? 1 : 0) || a.stage - b.stage || a.order - b.order)
    .map(({ item, stage }) => ({ item, stage }));
}

function timetableTable(ctx) {
  const heads = ctx.stages
    .map((stage, i) => `<th scope="col" class="tt-stage ${toneClass(i)}">${stageLabel(stage)}</th>`)
    .join("");
  const rows = timetableRows(ctx)
    .map(({ start, cells }) => {
      const tds = cells
        .map((items, i) => `<td class="tt-cell tt-col-${i % 2}">${items.map(slot).join("")}</td>`)
        .join("");
      return `<tr><th scope="row" class="tt-time">${escapeHtml(start)}</th>${tds}</tr>`;
    })
    .join("\n");
  return `<div class="tt-table-wrap">
<table class="tt-table">
<thead><tr><th scope="col" class="tt-time-head">TIME (KST)</th>${heads}</tr></thead>
<tbody>
${rows}
</tbody>
</table>
</div>`;
}

function timetableListHtml(ctx) {
  const items = timetableList(ctx)
    .map(({ item, stage }) => {
      const name = item.name === undefined ? "" : `<p class="tt-name">${escapeHtml(item.name)}</p>`;
      return `<li class="tt-item"><span class="stage-label ${toneClass(stage)}">${stageLabel(ctx.stages[stage])}</span><p class="tt-range">${timeRange(item)}</p><p class="tt-title">${escapeHtml(item.title)}</p>${name}</li>`;
    })
    .join("\n");
  return `<ol class="tt-list">\n${items}\n</ol>`;
}

export function renderTimetable(ctx) {
  const main = ctx.timetableLocked
    ? `${stageLabels(ctx)}
${osWindow({
  className: "window-lock",
  title: "TIMETABLE.SYS",
  body: lockBody("[???]", "ACCESS LOCKED"),
  bodyClass: "window-body window-body-center",
})}`
    : // Below 900px the table and its stage heads are hidden, so the stage row stands in for them;
      // it keeps a stage with no sessions visible on phones.
      `${timetableTable(ctx)}\n${stageLabels(ctx, "stage-labels-narrow")}\n${timetableListHtml(ctx)}`;
  const body = `${pageHead("TIMETABLE", EVENT_LINE)}
${main}`;
  return page(ctx, { key: "timetable", title: PAGE_TITLES.timetable, body });
}

// ------------------------------------------------------------------ password pages (add-rewind-page D8, lock-event-site D4)

const NO_SCRIPT_NOTICE = '<p class="gate-status">JAVASCRIPT IS REQUIRED</p>';

/**
 * The [???] heading and the password form; data is the form's own attributes, already escaped.
 * The field has no name, so a submit before the script runs cannot put the password in the address.
 */
function passwordForm(data) {
  return `<h1 class="lock-mark">[???]</h1>
<form class="gate-form" ${data}>
<label class="lock-label" for="gate-password">ENTER PASSWORD</label>
<input class="gate-input" id="gate-password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false">
<button class="gate-button" type="submit">OPEN</button>
<p class="gate-status" role="status"></p>
</form>`;
}

function gateWindow(title, body) {
  return osWindow({ className: "window-lock", title, body, bodyClass: "window-body window-body-center" });
}

/**
 * What is deployed in place of an event page: its password screen, holding the page's HTML encrypted.
 * title is that page's own. The window starts hidden; src/site-lock.mjs shows it when it has to ask.
 */
export function renderSiteLock(ctx, { title, payload }) {
  return `<!DOCTYPE html>
<html lang="en">
${head(ctx, title)}
<body class="page page-gate">
${backdrop(ctx)}
<main class="gate" hidden>
${gateWindow("LOGIN.EXE", passwordForm(`data-page="${escapeHtml(payload)}"`))}
</main>
<noscript>
<div class="gate">
${gateWindow("LOGIN.EXE", NO_SCRIPT_NOTICE)}
</div>
</noscript>
<script type="module">
${ctx.siteLockScript}
</script>
</body>
</html>
`;
}

/**
 * Stands apart from the event pages: no navigation, header or footer.
 * The template holds the opened deck's theme; it does nothing on this page (theme-rewind-deck).
 */
export function renderRewind(ctx) {
  const deck = `data-deck="${escapeHtml(ctx.deckFile)}" data-sha256="${escapeHtml(ctx.deckSha256)}"`;
  const body = `${passwordForm(deck)}
<noscript>${NO_SCRIPT_NOTICE}</noscript>`;
  return `<!DOCTYPE html>
<html lang="en">
${head(ctx, `REWIND // ${EVENT_NAME}`)}
<body class="page page-gate">
${backdrop(ctx)}
<main class="gate">
${gateWindow("REWIND.EXE", body)}
</main>
<template>
<link rel="stylesheet" href="${escapeHtml(GALMURI_CSS_URL)}">
<link rel="stylesheet" href="${escapeHtml(FONTS_URL)}">
<style>
${ctx.deckTheme}
</style>
</template>
<script type="module">
${ctx.rewindScript}
</script>
</body>
</html>
`;
}
