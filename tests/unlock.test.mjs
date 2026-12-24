// Locking and unlocking of the lineup and the timetable, one fixture per state (design D3, D14).

import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { build } from "../tools/build.mjs";
import { repoPath, buildInto, filesUnder, GUIDE_COPY, STAGE_LABELS, TIME_RANGE, pageText, innerOf } from "./helpers.mjs";

const fixture = (name) => repoPath("tests/fixtures", name);
const PAGES = ["main", "lineup", "timetable"];
const NAMES = ["TESTER_ALPHA", "TESTER_BRAVO", "TESTER_CHARLIE"];
const LOCK = ["[???]", "ACCESS LOCKED"];

function useSite(program) {
  const state = {};
  before(async () => {
    Object.assign(state, await buildInto(build, { eventPath: fixture("event.json"), programPath: fixture(program) }));
    state.text = Object.fromEntries(PAGES.map((p) => [p, pageText(state.pages[p])]));
  });
  after(() => state.cleanup?.());
  return state;
}

/** Text of each lineup card, in page order. */
function cards(html) {
  return html
    .split(/<li class="card\b/)
    .slice(1)
    .map((chunk) => pageText(`<li ${chunk.slice(0, chunk.indexOf("</li>"))}`));
}

/** [time, cell per stage...] for each row of the published timetable table. */
function tableRows(html) {
  const body = innerOf(html, "<tbody[^>]*>", "tbody");
  assert.ok(body, "timetable table present");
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
function listItems(html) {
  const list = innerOf(html, '<ol class="tt-list"[^>]*>', "ol");
  assert.ok(list, "timetable list present");
  return list
    .split(/<li\b/)
    .slice(1)
    .map((item) => pageText(`<li${item.slice(0, item.indexOf("</li>"))}`));
}

describe("lineup published, timetable locked", () => {
  const site = useSite("program-lineup-only.json");

  test("main LINEUP.EXE window shows the act count and links to the lineup", () => {
    const window = innerOf(site.pages.main, '<a class="window window-lineup[^"]*"[^>]*>', "a");
    assert.ok(window, "LINEUP.EXE window is a link");
    assert.match(site.pages.main, /<a class="window window-lineup[^"]*" href="lineup\/">/);
    assert.equal(pageText(window), "LINEUP.EXE × [3 ACTS] ACCESS GRANTED");
    for (const copy of LOCK) assert.ok(!site.text.main.includes(copy), copy);
  });

  test("the rest of the guide copy on the main page is unchanged", () => {
    const missing = GUIDE_COPY.filter((c) => !LOCK.includes(c)).filter((c) => !site.text.main.includes(c));
    assert.deepEqual(missing, []);
  });

  test("lineup page shows every act in file order, and no stage", () => {
    assert.deepEqual(cards(site.pages.lineup), [
      "ALPHA_CORE.EXE T TESTER_ALPHA",
      "TESTER_BRAVO T TESTER_BRAVO",
      "CHARLIE.DAT T TESTER_CHARLIE",
    ]);
    for (const copy of [...STAGE_LABELS, "STAGE"]) assert.ok(!site.text.lineup.includes(copy), copy);
    for (const copy of LOCK) assert.ok(!site.text.lineup.includes(copy), copy);
  });

  test("timetable page stays locked", () => {
    for (const copy of ["TIMETABLE.SYS", ...LOCK, ...STAGE_LABELS]) assert.ok(site.text.timetable.includes(copy), copy);
    assert.ok(!site.text.timetable.includes("TIME (KST)"));
  });

  test("no session title or time range anywhere", () => {
    for (const page of PAGES) assert.doesNotMatch(site.text[page], TIME_RANGE, page);
    assert.doesNotMatch(site.pages.timetable, /<table\b|class="tt-list"/);
  });
});

describe("timetable published, lineup locked", () => {
  const site = useSite("program-timetable-only.json");

  test("timetable page shows time ranges and titles", () => {
    assert.ok(site.text.timetable.includes("TIME (KST)"));
    assert.deepEqual(tableRows(site.pages.timetable), [
      ["19:00", "19:00–19:40 OPENING CEREMONY", ""],
      ["19:40", "", "19:40–20:30 QUIZ NIGHT"],
    ]);
    for (const copy of LOCK) assert.ok(!site.text.timetable.includes(copy), copy);
  });

  test("lineup page and main window stay locked", () => {
    for (const copy of ["LINEUP.EXE", ...LOCK]) assert.ok(site.text.lineup.includes(copy), copy);
    assert.doesNotMatch(site.pages.lineup, /class="card\b/);
    for (const copy of LOCK) assert.ok(site.text.main.includes(copy), copy);
    assert.ok(!site.text.main.includes("ACCESS GRANTED"));
    assert.doesNotMatch(site.pages.main, /<a class="window window-lineup/);
  });

  test("no performer name anywhere", () => {
    for (const page of PAGES) for (const name of NAMES) assert.ok(!site.text[page].includes(name), `${page}: ${name}`);
  });
});

describe("both published", () => {
  const site = useSite("program-full.json");

  test("table has one row per start time, in start order, file order inside a cell", () => {
    assert.deepEqual(tableRows(site.pages.timetable), [
      ["19:00", "19:00–19:30 OPENING CEREMONY 19:00–19:20 SOUND CHECK", ""],
      ["20:00", "20:00–20:45 LORE KEYNOTE TESTER_CHARLIE", "20:00–21:00 KARAOKE BATTLE TESTER_BRAVO"],
      ["23:25", "23:25–24:00+ FINAL ENCORE TESTER_ALPHA", ""],
    ]);
  });

  test("table heads are the time column and the stages", () => {
    const head = pageText(innerOf(site.pages.timetable, "<thead[^>]*>", "thead"));
    assert.equal(head, `TIME (KST) ${STAGE_LABELS.join(" ")}`);
  });

  test("narrow-screen list is in start order, then stage order, with stage labels", () => {
    assert.deepEqual(listItems(site.pages.timetable), [
      "ROOT // CH_01 19:00–19:30 OPENING CEREMONY",
      "ROOT // CH_01 19:00–19:20 SOUND CHECK",
      "ROOT // CH_01 20:00–20:45 LORE KEYNOTE TESTER_CHARLIE",
      "HASSIUM // CH_02 20:00–21:00 KARAOKE BATTLE TESTER_BRAVO",
      "ROOT // CH_01 23:25–24:00+ FINAL ENCORE TESTER_ALPHA",
    ]);
  });

  test("open end keeps its plus sign", () => {
    assert.ok(site.text.timetable.includes("23:25–24:00+"));
  });

  test("no locked marks are left", () => {
    for (const page of PAGES) for (const copy of LOCK) assert.ok(!site.text[page].includes(copy), `${page}: ${copy}`);
  });
});

describe("timetable published for one stage only", () => {
  const site = useSite("program-one-stage.json");

  test("every stage label stays visible below 900px, where the table is hidden", () => {
    // The table (and its <thead>) is display:none below 900px, so drop it and look at what is left.
    const narrow = site.pages.timetable.replace(/<div class="tt-table-wrap">[\s\S]*?<\/table>\s*<\/div>/, "");
    assert.notEqual(narrow, site.pages.timetable, "table wrapper found and removed");
    const outsideList = narrow.replace(/<ol class="tt-list"[\s\S]*?<\/ol>/, "");
    for (const label of STAGE_LABELS) assert.ok(pageText(outsideList).includes(label), label);
  });

  test("the empty stage is still a column in the table", () => {
    assert.deepEqual(tableRows(site.pages.timetable), [["19:00", "", "19:00–19:45 QUIZ NIGHT"]]);
  });
});

describe("lineup photos on the page (publish-lineup D4, D5)", () => {
  const PHOTO = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 10, 20, 30, 40]);
  const PHOTO_URL = `data:image/jpeg;base64,${PHOTO.toString("base64")}`;
  const state = {};
  let dir;
  before(async () => {
    dir = await mkdtemp(join(tmpdir(), "ilpak-lineup-"));
    await mkdir(join(dir, "photos"));
    for (const name of ["alpha.jpg", "unused.jpg"]) await writeFile(join(dir, "photos", name), PHOTO);
    const lineup = [
      { name: "TESTER_ALPHA", file: "ALPHA.JPG", photo: "alpha.jpg" },
      { name: "waf" },
      { name: "TESTER_BRAVO", stage: "HASSIUM", photo: "alpha.jpg" },
    ];
    const programPath = join(dir, "program.json");
    await writeFile(programPath, JSON.stringify({ lineup, timetable: [] }));
    Object.assign(state, await buildInto(build, { eventPath: fixture("event.json"), programPath }));
  });
  after(async () => {
    await state.cleanup?.();
    await rm(dir, { recursive: true, force: true });
  });
  const cardHtml = (i) => state.pages.lineup.split(/(?=<li class="card\b)/)[i + 1];

  test("a card shows the act's own photo, silent for screen readers because the name follows", () => {
    assert.ok(cardHtml(0).includes(`<img class="card-photo" src="${PHOTO_URL}" alt="" width="256" height="256">`));
    assert.doesNotMatch(cardHtml(0), /card-initial/);
  });

  test("a card without a photo shows the first letter of the name in the photo's place", () => {
    assert.ok(cardHtml(1).includes('<p class="card-photo card-initial" aria-hidden="true">W</p>'));
    assert.doesNotMatch(cardHtml(1), /<img\b/);
  });

  test("no card shows a stage, whether the data has one or not", () => {
    assert.deepEqual(cards(state.pages.lineup), [
      "ALPHA.JPG TESTER_ALPHA",
      "waf W waf",
      "TESTER_BRAVO TESTER_BRAVO",
    ]);
  });

  test("photos are only inside the lineup page: no photo file is deployed", async () => {
    const files = (await readdir(state.outDir, { recursive: true })).map(String);
    assert.deepEqual(files.filter((f) => /\.jpe?g$|photos/i.test(f)), []);
    for (const page of ["main", "timetable"]) assert.ok(!state.pages[page].includes("data:image"), page);
    for (const page of PAGES) assert.ok(!state.locked[page].includes("data:image"), `locked ${page}`);
  });
});

describe("no photo while the lineup is locked (publish-lineup D4)", () => {
  const site = useSite("program-locked.json");

  test("no built file holds an image from the lineup", async () => {
    for (const file of [...(await filesUnder(site.outDir)), ...(await filesUnder(site.openDir))]) {
      const body = await readFile(file, "latin1");
      assert.ok(!body.includes("data:image"), file);
      assert.ok(!body.startsWith("\xff\xd8\xff"), file);
    }
  });
});

describe("HTML special characters in content", () => {
  const site = useSite("program-escape.json");
  const ESCAPED = "&lt;b&gt;A&amp;B &quot;Q&quot;&lt;/b&gt;";

  test("the first letter that stands in for a photo is escaped (RF2)", () => {
    assert.ok(site.pages.lineup.includes('<p class="card-photo card-initial" aria-hidden="true">&lt;</p>'));
  });

  test("names are escaped on the lineup and timetable pages", () => {
    assert.ok(site.pages.lineup.includes(ESCAPED));
    assert.ok(site.pages.timetable.includes(ESCAPED));
    assert.ok(site.pages.lineup.includes("&lt;i&gt;&#39;X&#39;&lt;/i&gt;.EXE"));
    assert.ok(site.pages.timetable.includes("Q&amp;A &lt;3 &#39;LIVE&#39;"));
  });

  test("raw markup from content never reaches a page", () => {
    for (const page of PAGES) {
      assert.ok(!site.pages[page].includes("<b>A&B"), page);
      assert.ok(!site.pages[page].includes("<i>'X'"), page);
      assert.doesNotMatch(site.pages[page], /<b>|<i>/, page);
    }
  });

  test("the text reads back as written", () => {
    assert.ok(site.text.lineup.includes('<b>A&B "Q"</b>'));
    assert.ok(site.text.timetable.includes("Q&A <3 'LIVE'"));
  });
});
