// Checks the password screen of the event pages, its encryption and the locked build (lock-event-site).
// The passwords here are made up. Test names start with the part they check ("crypto:", "lock:", ...).

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createDecipheriv, pbkdf2Sync } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  STORAGE_KEY,
  decryptPage,
  deriveSiteKey,
  encryptPage,
  sitePasswordProblem,
  startSiteLock,
} from "../src/site-lock.mjs";
import * as render from "../src/render.mjs";
import { ProgramError, assertInlineScript, build } from "../tools/build.mjs";
import {
  FOOTER,
  GUIDE_COPY,
  INVITE,
  NAV,
  ROOT,
  SITE_PASSWORD_FIXTURE as PASSWORD,
  STAGE_LABELS,
  TIME_RANGE,
  TITLES,
  buildInto,
  cssRules,
  decodeEntities,
  filesUnder,
  innerOf,
  pageText,
  repoPath,
  textNodes,
} from "./helpers.mjs";

const HTML = "<!DOCTYPE html>\n<p>MADE-UP PAGE 지어낸 페이지 × –</p>\n";
const KEY = await deriveSiteKey(PASSWORD);
const PAYLOAD = await encryptPage(HTML, KEY);

// ---------------------------------------------------------------- encryption (D2, D3)

test("crypto: a page comes back unchanged, Korean and large pages included", async () => {
  assert.equal(await decryptPage(PAYLOAD, KEY), HTML);
  const large = HTML.repeat(10_000);
  assert.equal(await decryptPage(await encryptPage(large, KEY), KEY), large);
});

test("crypto: one password always gives one key; spaces and line breaks around it do not matter (RF2)", async () => {
  assert.equal(Buffer.from(KEY, "base64").length, 32);
  assert.equal(await deriveSiteKey(PASSWORD), KEY);
  assert.equal(await deriveSiteKey(` \t${PASSWORD}\r\n`), KEY);
  assert.notEqual(await deriveSiteKey(PASSWORD.toLowerCase()), KEY, "case matters");
  assert.notEqual(await deriveSiteKey(PASSWORD.replace(" ", "")), KEY, "inner spaces matter");
});

test("crypto: every encryption uses a new IV", async () => {
  const again = await encryptPage(HTML, KEY);
  const iv = (payload) => Buffer.from(payload, "base64").toString("hex", 0, 12);
  assert.notEqual(iv(again), iv(PAYLOAD));
  assert.notEqual(again, PAYLOAD);
});

test("crypto: a wrong key and a payload changed by one byte are rejected", async () => {
  await assert.rejects(decryptPage(PAYLOAD, await deriveSiteKey(`${PASSWORD}!`)));
  const bytes = Buffer.from(PAYLOAD, "base64");
  for (const at of [0, 12, bytes.length - 1]) {
    const changed = Buffer.from(bytes);
    changed[at] ^= 1;
    await assert.rejects(decryptPage(changed.toString("base64"), KEY), `byte ${at}`);
  }
});

test("crypto: an independent PBKDF2 and AES-GCM implementation reads the payload", () => {
  const key = pbkdf2Sync(PASSWORD, "ilpak-event-site", 600_000, 32, "sha256");
  assert.equal(key.toString("base64"), KEY);
  const bytes = Buffer.from(PAYLOAD, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(-16));
  const plain = Buffer.concat([decipher.update(bytes.subarray(12, -16)), decipher.final()]);
  assert.equal(plain.toString("utf8"), HTML);
});

const NOT_SET = "SITE_PASSWORD: not set (the password that opens the event pages)";
const NOT_ASCII = "SITE_PASSWORD: use only ASCII letters, digits, symbols and spaces";
const TOO_SHORT = "SITE_PASSWORD: use at least 6 characters";

test("crypto: password rules are 6 or more printable ASCII characters", () => {
  for (const empty of [undefined, "", " \r\n"]) assert.equal(sitePasswordProblem(empty), NOT_SET);
  for (const other of ["지어낸 비밀번호", "otter가42", "otter\t42", "가"]) assert.equal(sitePasswordProblem(other), NOT_ASCII);
  for (const short of ["otter", " otter\n"]) assert.equal(sitePasswordProblem(short), TOO_SHORT);
  for (const good of ["otter4", PASSWORD, `${PASSWORD}\n`]) assert.equal(sitePasswordProblem(good), null);
});

// ---------------------------------------------------------------- password screen behaviour (D4, D5)

/** localStorage stand-in; `fail` names the methods that throw, as in a browser that blocks storage. */
function fakeStorage(saved = {}, fail = []) {
  const items = new Map(Object.entries(saved));
  const guard = (name) => {
    if (fail.includes(name)) throw new Error(`${name} is blocked`);
  };
  const area = {
    getItem: (key) => (guard("getItem"), items.get(key) ?? null),
    setItem: (key, value) => (guard("setItem"), void items.set(key, String(value))),
  };
  return { items, storage: () => (guard("localStorage"), area) };
}

/** startSiteLock on fake elements, once its first look at the storage is over. */
async function lock({ store = fakeStorage(), subtle = crypto.subtle } = {}) {
  const listeners = {};
  const state = { opened: [], focused: 0, selected: 0, prevented: 0 };
  const el = {
    gate: { hidden: true },
    form: { dataset: { page: PAYLOAD }, addEventListener: (type, listener) => (listeners[type] = listener) },
    input: { value: "", readOnly: false, focus: () => (state.focused += 1), select: () => (state.selected += 1) },
    button: { disabled: false },
    status: { textContent: "" },
  };
  await startSiteLock({ ...el, subtle, storage: store.storage, open: (html) => state.opened.push(html) });
  /** Submits the form; resolves when the attempt has ended. */
  const submit = (password) => {
    if (password !== undefined) el.input.value = password;
    return listeners.submit?.({ preventDefault: () => (state.prevented += 1) });
  };
  const usable = () => !el.gate.hidden && !el.button.disabled && !el.input.readOnly;
  return { ...el, state, store, submit, usable };
}

test("lock: a remembered key opens the page without showing the screen", async () => {
  const l = await lock({ store: fakeStorage({ [STORAGE_KEY]: KEY }) });
  assert.deepEqual(l.state.opened, [HTML]);
  assert.equal(l.gate.hidden, true);
});

test("lock: no key, an old password's key or a broken value asks again without a message (RF5)", async () => {
  const SAVED = {
    "no key": {},
    "old password": { [STORAGE_KEY]: await deriveSiteKey("Badger 7") },
    "not base64": { [STORAGE_KEY]: "%%% 깨진 값" },
    "wrong length": { [STORAGE_KEY]: "AAAA" },
    "empty value": { [STORAGE_KEY]: "" },
  };
  for (const [name, saved] of Object.entries(SAVED)) {
    const l = await lock({ store: fakeStorage(saved) });
    assert.ok(l.usable(), name);
    assert.equal(l.status.textContent, "", name);
    assert.deepEqual(l.state.opened, [], name);
    await l.submit(PASSWORD);
    assert.deepEqual(l.state.opened, [HTML], `${name}: the right password still opens it`);
    assert.equal(l.store.items.get(STORAGE_KEY), KEY, `${name}: the new key replaces the old value`);
  }
});

test("lock: the right password opens the page once and saves only the key (RF2)", async () => {
  const l = await lock();
  await l.submit(` ${PASSWORD}\n`);
  assert.deepEqual(l.state.opened, [HTML]);
  assert.equal(l.state.prevented, 1, "the browser does not submit the form itself");
  assert.deepEqual([...l.store.items], [[STORAGE_KEY, KEY]]);
  assert.ok(!JSON.stringify([...l.store.items]).includes(PASSWORD), "the password itself is not stored");
});

test("lock: a wrong password says ACCESS DENIED, saves nothing, then another try works", async () => {
  const l = await lock();
  for (const wrong of ["not the password", "한글"]) {
    await l.submit(wrong);
    assert.equal(l.status.textContent, "ACCESS DENIED", wrong);
    assert.ok(l.usable(), "can type and submit again");
    assert.deepEqual(l.state.opened, []);
    assert.equal(l.store.items.size, 0);
  }
  assert.equal(l.input.value, "한글", "the text stays, selected");
  assert.deepEqual([l.state.focused, l.state.selected], [2, 2]);
  await l.submit(PASSWORD);
  assert.deepEqual(l.state.opened, [HTML]);
});

test("lock: shows DECRYPTING... and ignores a second submit while busy", async () => {
  const l = await lock();
  const first = l.submit(PASSWORD);
  assert.equal(l.status.textContent, "DECRYPTING...");
  assert.equal(l.button.disabled, true);
  assert.equal(l.input.readOnly, true);
  await Promise.all([first, l.submit()]);
  assert.equal(l.state.prevented, 2, "the ignored submit does not reload the page");
  assert.equal(l.state.opened.length, 1);
});

test("lock: an empty password only moves the focus", async () => {
  const l = await lock();
  await l.submit(" \n");
  assert.equal(l.state.prevented, 1);
  assert.equal(l.status.textContent, "");
  assert.equal(l.state.focused, 1);
  assert.ok(l.usable());
});

test("lock: a browser that blocks storage still opens the page (RF3)", async () => {
  for (const fail of [["localStorage"], ["getItem"], ["setItem"], ["getItem", "setItem"]]) {
    const l = await lock({ store: fakeStorage({}, fail) });
    assert.ok(l.usable(), `${fail}: asks for the password`);
    assert.equal(l.status.textContent, "");
    await l.submit(PASSWORD);
    assert.deepEqual(l.state.opened, [HTML], `${fail}: opens`);
  }
});

test("lock: without crypto.subtle it says UNSUPPORTED BROWSER at once", async () => {
  const l = await lock({ subtle: null, store: fakeStorage({ [STORAGE_KEY]: KEY }) });
  assert.equal(l.gate.hidden, false);
  assert.equal(l.status.textContent, "UNSUPPORTED BROWSER");
  assert.equal(l.button.disabled, true);
  await l.submit(PASSWORD);
  assert.deepEqual(l.state.opened, []);
});

// ---------------------------------------------------------------- the locked page (D4)

const SCRIPT = /<script type="module">([\s\S]*?)<\/script>/;
const LOCK_CTX = {
  root: "../",
  pageUrl: "https://example.test/lineup/",
  siteUrl: "https://example.test/",
  svgs: { grid: "<svg></svg>" },
  siteLockScript: "const a = 1;",
};
const lockPage = () => render.renderSiteLock(LOCK_CTX, { title: "A & B", payload: "cGF5bG9hZA==" });

test("page: shows only the confirmed English copy, and the title and payload it was given", () => {
  const html = lockPage();
  assert.deepEqual(textNodes(html.replace(SCRIPT, "")), [
    ...["LOGIN.EXE", "×", "[???]", "ENTER PASSWORD", "OPEN"],
    ...["LOGIN.EXE", "×", "JAVASCRIPT IS REQUIRED"],
  ]);
  assert.match(html, /<h1\b[^>]*>\[\?\?\?\]<\/h1>/);
  assert.equal(pageText(innerOf(html, "<title>", "title")), "A & B");
  assert.match(html, /<form\b[^>]* data-page="cGF5bG9hZA=="/);
  assert.equal(html.match(SCRIPT)?.[1].trim(), LOCK_CTX.siteLockScript);
  assert.equal(html.match(/<script\b/g).length, 1);
  assert.doesNotMatch(html, /<nav\b|<header\b|<footer\b/);
});

test("page: the window starts hidden, and the stylesheet lets it be hidden", async () => {
  assert.match(lockPage(), /<main class="gate" hidden>/);
  const rules = cssRules(await readFile(repoPath("src/styles.css"), "utf8"));
  assert.deepEqual(rules.filter((r) => r.selector === ".gate[hidden]").map((r) => r.body.trim()), ["display: none;"]);
});

test("page: without JavaScript a notice stands outside the hidden window, with no field", () => {
  const html = lockPage();
  assert.doesNotMatch(innerOf(html, "<main\\b[^>]*>", "main"), /<noscript/);
  const notice = innerOf(html, "<noscript>", "noscript");
  assert.equal(pageText(notice), "LOGIN.EXE × JAVASCRIPT IS REQUIRED");
  assert.doesNotMatch(notice, /<(?:input|button|form)\b/);
});

test("page: one labelled password field without a name, and an empty status line", () => {
  const html = lockPage();
  const inputs = html.match(/<input\b[^>]*>/g);
  assert.equal(inputs?.length, 1);
  assert.match(inputs[0], /type="password"/);
  assert.match(inputs[0], /autocomplete="current-password"/);
  assert.match(inputs[0], /autocapitalize="none"/);
  assert.doesNotMatch(inputs[0], /\bname=/, "a submit before the script runs cannot put the password in the address");
  assert.equal(html.match(/<label\b[^>]*for="([^"]*)"/)?.[1], inputs[0].match(/\bid="([^"]*)"/)?.[1]);
  assert.match(html, /<button\b[^>]*type="submit"[^>]*>OPEN<\/button>/);
  assert.match(html, /<p\b[^>]*role="status"[^>]*><\/p>/);
});

// ---------------------------------------------------------------- the build (D1, D2, D6)

const eventPath = repoPath("content/event.json");
const fixture = (name) => repoPath("tests/fixtures", name);
const locked = await buildInto(build, { eventPath, programPath: fixture("program-locked.json") });
after(() => locked.cleanup());
const published = await buildInto(build, { eventPath, programPath: fixture("program-full.json") });
after(() => published.cleanup());

const EVENT_PAGES = Object.keys(TITLES);
const payloadOf = (html) => html.match(/ data-page="([^"]*)"/)?.[1] ?? "";

/** The environment without SITE_PASSWORD, plus the given variables. */
function environment(extra = {}) {
  const { SITE_PASSWORD, ...rest } = process.env;
  return { ...rest, ...extra };
}

const runBuild = (outDir, env) =>
  spawnSync(process.execPath, [repoPath("tools/build.mjs"), "--out", outDir], { cwd: ROOT, env, encoding: "utf8" });

/** A fresh temporary folder, deleted when the test ends. */
async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), "ilpak-lock-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("build: every event page is deployed as a payload that the password opens", async () => {
  const script = (await readFile(repoPath("src/site-lock.mjs"), "utf8")).trim();
  for (const page of EVENT_PAGES) {
    const html = published.locked[page];
    assert.equal(html.match(SCRIPT)?.[1].trim(), script, `${page} carries src/site-lock.mjs`);
    const opened = await decryptPage(payloadOf(html), await deriveSiteKey(PASSWORD));
    assert.equal(opened, published.pages[page], page);
    assert.match(opened, /<nav class="site-nav">/, `${page} is the event page itself`);
    assert.doesNotMatch(html, /[ᄀ-ᇿ㄰-㆏가-힯]/, `${page}: no Korean, script included`);
  }
  const ivs = EVENT_PAGES.map((page) => payloadOf(published.locked[page]).slice(0, 16));
  assert.equal(new Set(ivs).size, EVENT_PAGES.length, "each page has its own IV");
  assert.doesNotMatch(published.pages.rewind, /data-page=/, "the other password page is not wrapped");
});

test("build: a missing or unusable password stops the build and keeps the old output (RF1)", async (t) => {
  const outDir = join(await tempDir(t), "dist");
  await mkdir(outDir);
  await writeFile(join(outDir, "kept.txt"), "previous build");
  const before = process.env.SITE_PASSWORD;
  delete process.env.SITE_PASSWORD; // the default of an undefined password
  t.after(() => {
    if (before !== undefined) process.env.SITE_PASSWORD = before;
  });
  const CASES = [
    [undefined, NOT_SET],
    ["", NOT_SET],
    ["otter", TOO_SHORT],
    ["지어낸 비밀번호", NOT_ASCII],
  ];
  for (const [sitePassword, message] of CASES) {
    await assert.rejects(build({ eventPath, programPath: fixture("program-locked.json"), outDir, sitePassword }), (err) => {
      assert.ok(err instanceof ProgramError, String(err));
      assert.deepEqual(err.errors, [message]);
      return true;
    });
    assert.deepEqual(await readdir(outDir), ["kept.txt"], message);
  }
});

test("build: the CLI reads SITE_PASSWORD and exits 1 without it (RF1)", async (t) => {
  const outDir = join(await tempDir(t), "dist");
  for (const env of [environment(), environment({ SITE_PASSWORD: "" })]) {
    const run = runBuild(outDir, env);
    assert.equal(run.status, 1);
    assert.equal(run.stderr.trim(), NOT_SET);
  }
  const run = runBuild(outDir, environment({ SITE_PASSWORD: `${PASSWORD}\n` }));
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), "built 4 pages");
  const html = await readFile(join(outDir, "index.html"), "utf8");
  assert.match(await decryptPage(payloadOf(html), await deriveSiteKey(PASSWORD)), /<nav class="site-nav">/);
});

test("build: a script that would end its element early is refused by name", () => {
  assert.throws(() => assertInlineScript('const a = "</SCRIPT>";', "src/made-up.mjs"), /src\/made-up\.mjs/);
});

// ---------------------------------------------------------------- no plaintext in the deployed files (D6)

test("plaintext: no deployed file holds page copy, names, titles, times or the password (RF4)", async () => {
  // On the password screen, in the link preview or in a CSS comment, so they may appear.
  const SHOWN = ["[???]", "×", "70%", "2026.12.27 SUN"];
  const { lineup, timetable } = JSON.parse(await readFile(fixture("program-full.json"), "utf8"));
  const content = [...lineup, ...timetable].flatMap((item) => [item.name, item.file, item.title]).filter(Boolean);
  const secrets = [
    ...GUIDE_COPY.filter((copy) => !SHOWN.includes(copy)),
    ...[...NAV, INVITE, ...FOOTER, ...STAGE_LABELS, PASSWORD, ...content],
  ];
  const opened = EVENT_PAGES.map((page) => decodeEntities(published.pages[page])).join("\n");
  for (const text of content) assert.ok(opened.includes(text), `${text} is on the opened pages`);
  assert.match(opened, TIME_RANGE);

  for (const site of [locked, published]) {
    const files = await filesUnder(site.outDir);
    assert.ok(files.length >= 8, "all deployed files are read");
    for (const file of files) {
      const body = decodeEntities(await readFile(file, "utf8"));
      assert.deepEqual(secrets.filter((text) => body.includes(text)), [], file);
      assert.doesNotMatch(body, TIME_RANGE, file);
    }
  }
});

// ---------------------------------------------------------------- the deploy workflow (D1)

test("workflow: only the Build step gets the password, from the repository secret", async () => {
  const workflow = (await readFile(repoPath(".github/workflows/pages.yml"), "utf8")).replaceAll("\r\n", "\n");
  assert.equal(workflow.match(/SITE_PASSWORD: /g)?.length, 1);
  assert.equal(workflow.match(/secrets\./g)?.length, 1);
  const steps = workflow.split(/\n(?= {6}- )/);
  const build = steps.find((step) => step.includes("- name: Build"));
  assert.match(build, /\n {8}env:\n {10}SITE_PASSWORD: \$\{\{ secrets\.SITE_PASSWORD \}\}\n/);
  assert.match(build, /\n {8}run: node tools\/build\.mjs$/);
});
