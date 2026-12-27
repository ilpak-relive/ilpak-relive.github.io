// Checks the password page /rewind/, its encrypted file and the tool that makes it (add-rewind-page).
// The deck and the passwords here are made up. Never put text from the real deck in this file.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";

import {
  HEADER_LENGTH,
  MIN_PASSWORD_LENGTH,
  decryptDeck,
  encryptDeck,
  isDeckFile,
  normalisePassword,
  passwordProblem,
  startGate,
  withTheme,
} from "../src/rewind.mjs";
import { GALMURI_CSS_URL } from "../src/render.mjs";
import { askNewPassword } from "../tools/encrypt-rewind.mjs";
import { ProgramError, assertInlineScript, build } from "../tools/build.mjs";
import {
  DECK_HTML,
  DECK_PASSWORD as PASSWORD,
  DECK_TEXT,
  OG_DESCRIPTION,
  ROOT,
  allowedColors,
  buildInto,
  colorRuleViolations,
  cssRules,
  disallowedHex,
  filesUnder,
  innerOf,
  metaContent,
  pageText,
  repoPath,
  textNodes,
} from "./helpers.mjs";

const DECK_BYTES = new TextEncoder().encode(DECK_HTML);
const eventPath = repoPath("content/event.json");
const programPath = repoPath("tests/fixtures/program-locked.json");
const deckFile = await encryptDeck(DECK_BYTES, PASSWORD);

/** A fresh temporary folder, deleted when the test ends. */
async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), "ilpak-rewind-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

// ---------------------------------------------------------------- no plaintext in the repository (D10)

const git = (repo, ...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" });

/** Every .html and .htm file git tracks or would add, sorted. -z keeps Korean names unquoted. */
function htmlFilesIn(repo) {
  return git(repo, "ls-files", "-z", "--cached", "--others", "--exclude-standard")
    .split("\0")
    .filter((path) => /\.html?$/i.test(path))
    .sort();
}

test("repo: a copy of the original deck is ignored by git", () => {
  const copies = ["ILPAK_Rewind_2026.html", "content/ilpak_rewind.html"];
  assert.deepEqual(git(ROOT, "check-ignore", ...copies).trim().split("\n"), copies);
});

test("repo: git treats content/rewind.bin as binary", () => {
  assert.equal(git(ROOT, "check-attr", "binary", "content/rewind.bin").trim(), "content/rewind.bin: binary: set");
});

test("repo: no HTML file besides the known four, so a renamed deck is caught (RF3)", () => {
  assert.deepEqual(htmlFilesIn(ROOT), [
    "design/stitch/export/ilpak_re_live_2026_mobile/code.html",
    "design/stitch/export/ilpak_re_live_2026_split_layout/code.html",
    "tests/layout/harness.html",
    "tools/og-card.html",
  ]);
});

test("repo: the HTML check sees untracked files and Korean names (RF3)", async (t) => {
  const repo = await tempDir(t);
  git(repo, "init", "--quiet");
  for (const name of ["deck.html", "송년회.html", "OLD.HTM", "notes.txt"]) await writeFile(join(repo, name), "x");
  assert.deepEqual(htmlFilesIn(repo), ["OLD.HTM", "deck.html", "송년회.html"]);
});

// ---------------------------------------------------------------- encryption (D2, D3)

test("crypto: the right password gives the same bytes back", async () => {
  assert.deepEqual(await decryptDeck(deckFile, PASSWORD), DECK_BYTES);
});

test("crypto: file format is magic, salt, IV, then ciphertext with its tag", async () => {
  assert.equal(HEADER_LENGTH, 36);
  assert.equal(Buffer.from(deckFile.subarray(0, 8)).toString("latin1"), "ILPAKRW1");
  assert.equal(deckFile.length, HEADER_LENGTH + DECK_BYTES.length + 16);
  assert.ok(!Buffer.from(deckFile).includes(DECK_TEXT), "no plaintext in the file");

  const again = await encryptDeck(DECK_BYTES, PASSWORD);
  const part = (file, from, to) => Buffer.from(file.subarray(from, to)).toString("hex");
  assert.notEqual(part(again, 8, 24), part(deckFile, 8, 24), "new salt every time");
  assert.notEqual(part(again, 24, 36), part(deckFile, 24, 36), "new IV every time");
  assert.notEqual(part(again, 36), part(deckFile, 36), "so the ciphertext differs");
});

test("crypto: the file is what an independent PBKDF2 and AES-GCM implementation reads", async () => {
  const { pbkdf2Sync, createDecipheriv } = await import("node:crypto");
  const file = Buffer.from(deckFile);
  const key = pbkdf2Sync(PASSWORD, file.subarray(8, 24), 600_000, 32, "sha256");
  const decipher = createDecipheriv("aes-256-gcm", key, file.subarray(24, 36));
  decipher.setAAD(file.subarray(0, 36));
  decipher.setAuthTag(file.subarray(-16));
  const plain = Buffer.concat([decipher.update(file.subarray(36, -16)), decipher.final()]);
  assert.equal(plain.toString("utf8"), DECK_HTML);
});

test("crypto: a wrong password and a file changed by one byte are rejected", async () => {
  const rejected = { name: "OperationError" };
  await assert.rejects(decryptDeck(deckFile, `${PASSWORD}!`), rejected);
  await assert.rejects(decryptDeck(deckFile, PASSWORD.toLowerCase()), rejected, "case matters");
  for (const at of [0, 8, 24, HEADER_LENGTH, deckFile.length - 1]) {
    const changed = deckFile.slice();
    changed[at] ^= 1;
    await assert.rejects(decryptDeck(changed, PASSWORD), rejected, `byte ${at}`);
  }
});

test("crypto: spaces and line breaks around a pasted password do not matter (RF1)", async () => {
  assert.equal(normalisePassword(` \t${PASSWORD}\r\n`), PASSWORD);
  assert.deepEqual(await decryptDeck(deckFile, `  ${PASSWORD}\r\n`), DECK_BYTES);
  const padded = await encryptDeck(DECK_BYTES, `\n${PASSWORD} `);
  assert.deepEqual(await decryptDeck(padded, PASSWORD), DECK_BYTES);
});

test("crypto: password rules are 16 or more printable ASCII characters", () => {
  assert.equal(MIN_PASSWORD_LENGTH, 16);
  assert.equal(passwordProblem(PASSWORD), null);
  assert.equal(passwordProblem("a".repeat(16)), null);
  assert.match(passwordProblem("a".repeat(15)), /16/);
  assert.match(passwordProblem(` ${"a".repeat(15)} `), /16/, "outer spaces do not count");
  assert.match(passwordProblem(""), /16/);
  assert.match(passwordProblem("지어낸 비밀번호 열여섯 글자 넘게 쓰기"), /ASCII/);
  assert.match(passwordProblem(`${PASSWORD}가`), /ASCII/);
  assert.match(passwordProblem("tab\tinside the password"), /ASCII/);
});

test("crypto: isDeckFile accepts only files with the magic and a body", () => {
  assert.equal(isDeckFile(deckFile), true);
  assert.equal(isDeckFile(DECK_BYTES), false);
  assert.equal(isDeckFile(new Uint8Array(0)), false);
  assert.equal(isDeckFile(deckFile.subarray(0, HEADER_LENGTH + 16)), false);
  assert.equal(isDeckFile(deckFile.subarray(0, HEADER_LENGTH + 17)), true);
});

// ---------------------------------------------------------------- tools/encrypt-rewind.mjs (D9)

/** Runs the tool with the password on standard input; stdout and stderr come back joined. */
function runTool(args, input) {
  const result = spawnSync(process.execPath, [repoPath("tools/encrypt-rewind.mjs"), ...args], { input, encoding: "utf8" });
  return { code: result.status, stderr: result.stderr, output: result.stdout + result.stderr };
}

test("tool: encrypts a deck and prints only the path and size", async (t) => {
  const dir = await tempDir(t);
  const deck = join(dir, "deck.html");
  const out = join(dir, "out.bin");
  await writeFile(deck, DECK_HTML);
  const { code, output } = runTool([deck, "--out", out], `${PASSWORD}\r\nsecond line\n`);
  assert.equal(code, 0, output);
  assert.deepEqual(await decryptDeck(new Uint8Array(await readFile(out)), PASSWORD), DECK_BYTES);
  assert.ok(output.includes(out), "names the file");
  assert.ok(output.includes(String(HEADER_LENGTH + DECK_BYTES.length + 16)), "gives its size");
  assert.ok(!output.includes(PASSWORD) && !output.includes(DECK_TEXT), "no password and no content");
  assert.deepEqual((await readdir(dir)).sort(), ["deck.html", "out.bin"], "nothing else is left behind");
});

test("tool: accepts a BOM, blank lines and a lower-case doctype", async (t) => {
  const dir = await tempDir(t);
  const deck = join(dir, "deck.html");
  const out = join(dir, "out.bin");
  const html = `\uFEFF\n <!doctype HTML><p>x</p>`;
  await writeFile(deck, html);
  assert.equal(runTool([deck, "--out", out], PASSWORD).code, 0);
  assert.equal(Buffer.from(await decryptDeck(new Uint8Array(await readFile(out)), PASSWORD)).toString("utf8"), html);
});

test("tool: a refused run exits 1 with one line and keeps the old file (RF4)", async (t) => {
  const dir = await tempDir(t);
  const deck = join(dir, "deck.html");
  const notHtml = join(dir, "notes.txt");
  const out = join(dir, "out.bin");
  await writeFile(deck, DECK_HTML);
  await writeFile(notHtml, "just notes");
  await writeFile(out, "OLD FILE");
  const korean = "지어낸 비밀번호 열여섯 글자 넘게 쓰기";
  const CASES = [
    { name: "short password", args: [deck, "--out", out], input: "fifteen chars..\n", says: /16/ },
    { name: "Korean password", args: [deck, "--out", out], input: `${korean}\n`, says: /ASCII/ },
    { name: "no password", args: [deck, "--out", out], input: "", says: /16/ },
    { name: "not HTML", args: [notHtml, "--out", out], input: `${PASSWORD}\n`, says: /DOCTYPE/ },
    { name: "missing deck", args: [join(dir, "nope.html"), "--out", out], input: `${PASSWORD}\n`, says: /nope\.html/ },
    { name: "output is the deck itself", args: [deck, "--out", deck], input: `${PASSWORD}\n`, says: /--out/ },
    { name: "password as an argument", args: [deck, PASSWORD, "--out", out], input: "", says: /usage/ },
    { name: "no deck", args: ["--out", out], input: `${PASSWORD}\n`, says: /usage/ },
  ];
  for (const { name, args, input, says } of CASES) {
    const { code, stderr, output } = runTool(args, input);
    assert.equal(code, 1, name);
    assert.match(stderr, says, name);
    assert.equal(stderr.trim().split("\n").length, 1, `${name}: one line`);
    assert.ok(!output.includes(PASSWORD) && !output.includes(korean), `${name}: no password in the output`);
    assert.equal(await readFile(out, "utf8"), "OLD FILE", `${name}: old file kept`);
    assert.equal(await readFile(deck, "utf8"), DECK_HTML, `${name}: deck kept`);
  }
});

/** Answers the two terminal prompts of askNewPassword; each answer is typed once its prompt is shown. */
async function typeAnswers(...answers) {
  const input = new PassThrough();
  const output = new PassThrough();
  let shown = "";
  output.on("data", (chunk) => {
    shown += chunk;
    if (/password: $/i.test(shown) && answers.length > 0) {
      const answer = answers.shift();
      setImmediate(() => input.write(answer));
    }
  });
  const result = await askNewPassword({ input, output }).then(
    (password) => ({ password }),
    (error) => ({ error }),
  );
  return { ...result, shown };
}

test("tool: the terminal prompt asks twice and never shows what is typed", async () => {
  const { password, shown } = await typeAnswers(`${PASSWORD}\r`, `${PASSWORD}\r`);
  assert.equal(normalisePassword(password), PASSWORD);
  assert.equal(shown.replaceAll("\r", ""), "Password: \nRepeat password: \n");
});

test("tool: two different passwords, a bad password and Ctrl+C are refused at the prompt (RF4)", async () => {
  const different = await typeAnswers(`${PASSWORD}\r`, `${PASSWORD}!\r`);
  assert.match(different.error?.message, /do not match/);
  const short = await typeAnswers("too short\r");
  assert.match(short.error?.message, /16/);
  assert.doesNotMatch(short.shown, /Repeat/, "a refused password is not asked for again");
  const cancelled = await typeAnswers("half a pass\x03");
  assert.match(cancelled.error?.message, /cancelled/);
});

// ---------------------------------------------------------------- password screen behaviour (D5)

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const LOAD_FAILED = "LOAD FAILED // CHECK CONNECTION OR RELOAD";

const respond = (bytes, extra = {}) => ({
  ok: true,
  arrayBuffer: async () => bytes.slice().buffer,
  ...extra,
});

/** startGate on fake elements. `replies` are used one per fetch; the last one repeats. */
function gate(replies, { subtle = crypto.subtle } = {}) {
  const listeners = {};
  const state = { fetched: [], opened: [], focused: 0, selected: 0, prevented: 0 };
  const el = {
    form: {
      dataset: { deck: "deck-made-up.bin", sha256: sha256(deckFile) },
      addEventListener: (type, listener) => (listeners[type] = listener),
    },
    input: { value: "", readOnly: false, focus: () => (state.focused += 1), select: () => (state.selected += 1) },
    button: { disabled: false },
    status: { textContent: "" },
  };
  startGate({
    ...el,
    subtle,
    fetch: async (url) => {
      state.fetched.push(url);
      const reply = replies[Math.min(state.fetched.length, replies.length) - 1];
      if (reply instanceof Error) throw reply;
      return reply;
    },
    open: (html) => state.opened.push(html),
  });
  /** Submits the form; resolves when the attempt has ended. */
  const submit = (password) => {
    if (password !== undefined) el.input.value = password;
    return listeners.submit?.({ preventDefault: () => (state.prevented += 1) });
  };
  const usable = () => !el.button.disabled && !el.input.readOnly;
  return { ...el, state, submit, usable, listeners };
}

test("gate: the right password opens the deck once", async () => {
  const g = gate([respond(deckFile)]);
  assert.equal(g.status.textContent, "", "nothing said before the first try");
  assert.ok(g.usable());
  await g.submit(` ${PASSWORD}\n`);
  assert.deepEqual(g.state.opened, [DECK_HTML]);
  assert.deepEqual(g.state.fetched, ["deck-made-up.bin"]);
  assert.equal(g.state.prevented, 1, "the browser does not submit the form itself");
});

test("gate: shows DECRYPTING... and ignores a second submit while busy", async () => {
  const g = gate([respond(deckFile)]);
  const first = g.submit(PASSWORD);
  assert.equal(g.status.textContent, "DECRYPTING...");
  assert.equal(g.button.disabled, true);
  assert.equal(g.input.readOnly, true);
  await Promise.all([first, g.submit()]);
  assert.equal(g.state.prevented, 2, "the ignored submit does not reload the page");
  assert.equal(g.state.fetched.length, 1);
  assert.equal(g.state.opened.length, 1);
});

test("gate: a wrong password says ACCESS DENIED, then another try reuses the file", async () => {
  const g = gate([respond(deckFile)]);
  for (const wrong of ["not the password", "short", "한글"]) {
    await g.submit(wrong);
    assert.equal(g.status.textContent, "ACCESS DENIED", wrong);
    assert.ok(g.usable(), "can type and submit again");
    assert.deepEqual(g.state.opened, []);
  }
  assert.equal(g.input.value, "한글", "the text stays, selected");
  assert.deepEqual([g.state.focused, g.state.selected], [3, 3]);
  await g.submit(PASSWORD);
  assert.deepEqual(g.state.opened, [DECK_HTML]);
  assert.equal(g.state.fetched.length, 1, "the file is not fetched again");
});

test("gate: an empty password only moves the focus", async () => {
  const g = gate([respond(deckFile)]);
  await g.submit(" \n");
  assert.equal(g.state.prevented, 1);
  assert.deepEqual(g.state.fetched, []);
  assert.equal(g.status.textContent, "");
  assert.equal(g.state.focused, 1);
  assert.ok(g.usable());
});

test("gate: a file that cannot be loaded is not a wrong password, and the next try fetches again (RF2)", async () => {
  const cut = deckFile.slice(0, deckFile.length - 5);
  const FAILURES = {
    "no network": new TypeError("Failed to fetch"),
    "404 after a redeploy": respond(new Uint8Array(9), { ok: false, status: 404 }),
    "connection lost while reading": respond(deckFile, { arrayBuffer: async () => Promise.reject(new TypeError("network error")) }),
    "file cut short": respond(cut),
  };
  for (const [name, failure] of Object.entries(FAILURES)) {
    const g = gate([failure, respond(deckFile)]);
    await g.submit(PASSWORD);
    assert.equal(g.status.textContent, LOAD_FAILED, name);
    assert.deepEqual(g.state.opened, [], name);
    assert.ok(g.usable(), `${name}: can try again`);
    assert.equal(g.input.value, PASSWORD, `${name}: the password stays`);
    await g.submit();
    assert.equal(g.state.fetched.length, 2, `${name}: fetched again`);
    assert.deepEqual(g.state.opened, [DECK_HTML], `${name}: opens without a reload`);
  }
});

test("gate: without crypto.subtle it says UNSUPPORTED BROWSER at once (RF5)", () => {
  const g = gate([respond(deckFile)], { subtle: null });
  assert.equal(g.status.textContent, "UNSUPPORTED BROWSER");
  assert.equal(g.button.disabled, true);
  g.submit(PASSWORD);
  assert.deepEqual(g.state.fetched, []);
});

// ---------------------------------------------------------------- the deck's theme (theme-rewind-deck)

test("theme: goes in just before the first </head>, everything else unchanged", () => {
  const theme = "<style>a{}</style>";
  assert.equal(withTheme("<head><title>x</title></head><body>y</body>", theme), `<head><title>x</title>${theme}</head><body>y</body>`);
  assert.equal(withTheme("<HEAD></HEAD><p>y</p>", theme), `<HEAD>${theme}</HEAD><p>y</p>`);
  const twice = '<head></head><script>const a = "</head>";</script>';
  assert.equal(withTheme(twice, theme), `<head>${theme}</head><script>const a = "</head>";</script>`);
});

test("theme: is copied as it is, also with $ patterns", () => {
  assert.equal(withTheme("<head></head>", "$& $1 $$ $`"), "<head>$& $1 $$ $`</head>");
});

test("theme: a deck without </head> opens as it is", () => {
  assert.equal(withTheme(DECK_HTML, "<style></style>"), DECK_HTML);
});

// ---------------------------------------------------------------- the built page (D7, D8)

const site = await buildInto(build, { eventPath, programPath });
after(() => site.cleanup());

const TEMPLATE = /<template>([\s\S]*?)<\/template>/;
const SCRIPT = /<script type="module">([\s\S]*?)<\/script>/;

test("build: the page carries src/rewind.mjs as its only script", async () => {
  assert.equal(site.pages.rewind.match(/<script\b/gi)?.length, 1);
  assert.equal(site.pages.rewind.match(SCRIPT)?.[1].trim(), (await readFile(repoPath("src/rewind.mjs"), "utf8")).trim());
  assert.doesNotThrow(() => assertInlineScript("const a = 1;", "src/rewind.mjs"));
  assert.throws(() => assertInlineScript('const a = "</SCRIPT>";', "src/rewind.mjs"), /src\/rewind\.mjs/);
});

test("build: the form names the file by its own hash", async () => {
  const form = site.pages.rewind.match(/<form\b[^>]*>/)?.[0] ?? "";
  const deck = form.match(/data-deck="([^"]*)"/)?.[1];
  const hash = form.match(/data-sha256="([^"]*)"/)?.[1];
  assert.match(hash ?? "", /^[0-9a-f]{64}$/);
  assert.equal(deck, `deck-${hash.slice(0, 12)}.bin`);
  assert.deepEqual((await readdir(join(site.outDir, "rewind"))).sort(), [deck, "index.html"]);
  const file = new Uint8Array(await readFile(join(site.outDir, "rewind", deck)));
  assert.equal(sha256(file), hash);
  assert.deepEqual(await decryptDeck(file, PASSWORD), DECK_BYTES);
});

test("theme: the page keeps the fonts and src/deck-theme.css in one inert template", async () => {
  const html = site.pages.rewind;
  assert.equal(html.match(/<template\b/gi)?.length, 1);
  const inside = html.match(TEMPLATE)?.[1] ?? "";
  assert.deepEqual(
    [...inside.matchAll(/<link rel="stylesheet" href="([^"]*)">/g)].map((m) => m[1].replaceAll("&amp;", "&")),
    [GALMURI_CSS_URL, "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap"],
  );
  assert.equal(innerOf(inside, "<style>", "style").trim(), (await readFile(repoPath("src/deck-theme.css"), "utf8")).trim());
  assert.match(html, /withTheme\(html, theme\)/, "the page opens the deck with it");
});

test("theme: palette colors only, LINE's dark mode colors only inside the chat room", async () => {
  const LINE = ["#111111", "#333333", "#FFFFFF", "#B7B7B7"];
  const allowed = await allowedColors();
  const css = await readFile(repoPath("src/deck-theme.css"), "utf8");
  assert.deepEqual(colorRuleViolations(css), []);
  const rules = cssRules(css);
  const inRoom = (rule) => rule.selector.split(",").every((s) => s.trim().startsWith(".chat-room"));
  for (const rule of rules) {
    assert.deepEqual(disallowedHex(rule.body, inRoom(rule) ? new Set([...allowed, ...LINE]) : allowed), [], rule.selector);
  }
  const room = rules.filter(inRoom).map((r) => r.body).join("\n");
  for (const color of LINE) assert.ok(room.includes(color), `${color} is used`);
  const bodyOf = (selector) => rules.find((r) => r.selector.split(",").some((s) => s.trim() === selector))?.body ?? "";
  assert.match(bodyOf(".chat-room"), /no-repeat, #111111;/, "the room is dark");
  assert.match(bodyOf(".chat-room .bubble"), /background: #333333; color: #FFFFFF;/, "white text on dark gray bubbles");
});

test("theme: the page number is hidden", async () => {
  const rules = cssRules(await readFile(repoPath("src/deck-theme.css"), "utf8")).filter((r) => r.selector.includes(".pageno"));
  assert.deepEqual(rules.map((r) => [r.selector.trim(), r.body.trim()]), [[".pageno", "display: none;"]]);
});

test("theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue)", async () => {
  const rules = cssRules(await readFile(repoPath("src/deck-theme.css"), "utf8")).filter((r) => r.body.includes("NEXT"));
  // Alone in its rule: a browser without :has() drops the whole rule, so nothing else may share it.
  assert.deepEqual(rules.map((r) => r.selector), [".slide:not(:has(.step:not(.shown)), :last-child)::after"]);
  assert.match(rules[0].body, /content: "NEXT ▶";/);
});

test("page: head has noindex and its own title and address", () => {
  const html = site.pages.rewind;
  const title = "REWIND // ILPAK Re:LIVE 2026";
  assert.equal(metaContent(html, "name", "robots"), "noindex, nofollow");
  assert.equal(pageText(innerOf(html, "<title>", "title")), title);
  assert.equal(metaContent(html, "property", "og:title"), title);
  assert.equal(metaContent(html, "property", "og:description"), OG_DESCRIPTION);
  assert.equal(metaContent(html, "property", "og:url"), "https://ilpak-relive.github.io/rewind/");
  assert.equal(metaContent(html, "property", "og:image"), "https://ilpak-relive.github.io/assets/og-image.png");
});

test("page: shows only the confirmed English copy, with a label and no name on the password field", () => {
  const html = site.pages.rewind.replace(SCRIPT, "").replace(TEMPLATE, "");
  assert.deepEqual(textNodes(html), ["REWIND.EXE", "×", "[???]", "ENTER PASSWORD", "OPEN", "JAVASCRIPT IS REQUIRED"]);
  assert.doesNotMatch(site.pages.rewind, /[ᄀ-ᇿ㄰-㆏가-힯]/, "no Korean anywhere, script included");
  assert.match(html, /<h1\b[^>]*>\[\?\?\?\]<\/h1>/);
  assert.match(html, /<noscript>.*JAVASCRIPT IS REQUIRED.*<\/noscript>/);
  assert.match(html, /<p\b[^>]*role="status"[^>]*><\/p>/, "the status line starts empty");
  assert.match(html, /<button\b[^>]*type="submit"[^>]*>OPEN<\/button>/);

  const inputs = html.match(/<input\b[^>]*>/g);
  assert.equal(inputs?.length, 1);
  assert.match(inputs[0], /type="password"/);
  assert.match(inputs[0], /autocomplete="current-password"/);
  assert.match(inputs[0], /autocapitalize="none"/);
  assert.match(inputs[0], /spellcheck="false"/);
  assert.doesNotMatch(inputs[0], /\bname=/, "a submit before the script runs cannot put the password in the address");
  assert.equal(html.match(/<label\b[^>]*for="([^"]*)"/)?.[1], inputs[0].match(/\bid="([^"]*)"/)?.[1], "the label belongs to the field");
});

test("page: nothing else in the site mentions the address", async () => {
  for (const dir of [site.outDir, site.openDir]) {
    for (const file of await filesUnder(dir)) {
      if (file.startsWith(join(dir, "rewind"))) continue;
      // A locked page's payload is random base64, which can spell the word by chance (lock-event-site D6).
      const body = (await readFile(file, "latin1")).replace(/ data-page="[^"]*"/, "");
      assert.doesNotMatch(body, /rewind/i, file);
    }
  }
  for (const name of ["sitemap.xml", "robots.txt"]) assert.ok(!existsSync(join(site.outDir, name)), name);
});

test("page: no built file contains the deck's text", async () => {
  for (const file of [...(await filesUnder(site.outDir)), ...(await filesUnder(site.openDir))]) {
    const body = await readFile(file);
    for (const secret of [DECK_TEXT, "MADE-UP DECK", PASSWORD]) assert.ok(!body.includes(secret), `${file}: ${secret}`);
  }
});

test("page: field and button are big enough for a phone", async () => {
  const css = await site.read("assets/styles.css");
  const rule = (selector) => css.match(new RegExp(`(?:^|\\n)\\${selector} \\{([^}]*)\\}`))?.[1] ?? "";
  const px = (body, prop) => Number(body.match(new RegExp(`(?:^|[\\s;])${prop}:\\s*(\\d+)px`))?.[1]);
  assert.ok(px(rule(".gate-input"), "font-size") >= 16, "iOS does not zoom in on the field");
  assert.ok(px(rule(".gate-input"), "min-height") >= 44);
  assert.ok(px(rule(".gate-button"), "min-height") >= 44);
});

// ---------------------------------------------------------------- failing builds (D7)

test("build failure: a missing or plaintext rewind.bin stops the build and keeps the old output", async (t) => {
  const dir = await tempDir(t);
  const outDir = join(dir, "dist");
  const kept = join(outDir, "kept.txt");
  const plaintext = join(dir, "plain.bin");
  const missing = join(dir, "missing.bin");
  await mkdir(outDir);
  await writeFile(kept, "previous build");
  await writeFile(plaintext, DECK_HTML);
  const CASES = [
    [missing, `rewind.bin: file not found at ${missing} (create it with node tools/encrypt-rewind.mjs <deck.html>)`],
    [plaintext, "rewind.bin: not an encrypted deck file"],
  ];
  for (const [rewindPath, message] of CASES) {
    await assert.rejects(build({ eventPath, programPath, rewindPath, outDir }), (err) => {
      assert.ok(err instanceof ProgramError, String(err));
      assert.deepEqual(err.errors, [message]);
      return true;
    });
    assert.deepEqual(await readdir(outDir), ["kept.txt"]);
  }
});

test("build failure: a theme that would end its <style> early stops the build and keeps the old output", async (t) => {
  const dir = await tempDir(t);
  const outDir = join(dir, "dist");
  const rewindPath = join(dir, "deck.bin");
  const deckThemePath = join(dir, "theme.css");
  await mkdir(outDir);
  await writeFile(join(outDir, "kept.txt"), "previous build");
  await writeFile(rewindPath, deckFile);
  await writeFile(deckThemePath, 'a::before { content: "</STYLE>"; }');
  await assert.rejects(build({ eventPath, programPath, rewindPath, deckThemePath, outDir }), /deck-theme\.css/);
  assert.deepEqual(await readdir(outDir), ["kept.txt"]);
});

const realFile = repoPath("content/rewind.bin");
test("content: the real rewind.bin is an encrypted deck file", { skip: !existsSync(realFile) && "not made yet" }, async () => {
  assert.ok(isDeckFile(new Uint8Array(await readFile(realFile))));
});
