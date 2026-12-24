// Checks content/program.json and content/event.json before anything is built.
// Every problem becomes one message: "<file> <path>: <problem>" (design D4).

const MAX_TEXT = 48;
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/;
const START = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const END = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)\+?$/;

// The name of a file in content/photos/; no path separators, so it cannot leave that folder.
const PHOTO = /^[a-z0-9-]+\.jpg$/;

const LINEUP_KEYS = { name: true, stage: false, file: false, photo: false };
const TIMETABLE_KEYS = { start: true, end: true, stage: true, title: true, name: false };

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Minutes since 00:00 for "HH:MM" or "HH:MM+". */
export function toMinutes(time) {
  const [h, m] = time.replace(/\+$/, "").split(":");
  return Number(h) * 60 + Number(m);
}

function checkText(value, report) {
  if (typeof value !== "string") return report("must be a string");
  const trimmed = value.trim();
  if (trimmed.length === 0) return report("must not be empty");
  if (trimmed.length > MAX_TEXT) {
    return report(`must be at most ${MAX_TEXT} characters (got ${trimmed.length})`);
  }
  if (HANGUL.test(trimmed)) report("must not contain Korean characters");
}

function checkItem(item, path, allowed, stageIds, report) {
  if (!isObject(item)) return report(path, "must be an object");
  let ok = true;
  for (const key of Object.keys(item)) {
    if (!(key in allowed)) {
      report(`${path}.${key}`, "unknown key");
      ok = false;
    }
  }
  for (const [key, required] of Object.entries(allowed)) {
    if (required && !(key in item)) {
      report(`${path}.${key}`, "is required");
      ok = false;
    }
  }
  for (const key of ["name", "title", "file"]) {
    if (key in allowed && key in item) {
      checkText(item[key], (problem) => {
        report(`${path}.${key}`, problem);
        ok = false;
      });
    }
  }
  if ("stage" in item) {
    if (typeof item.stage !== "string") {
      report(`${path}.stage`, "must be a string");
      ok = false;
    } else if (stageIds && !stageIds.includes(item.stage)) {
      report(`${path}.stage`, `${JSON.stringify(item.stage)} is not one of ${stageIds.join(", ")}`);
      ok = false;
    }
  }
  if ("photo" in allowed && "photo" in item) {
    if (typeof item.photo !== "string") {
      report(`${path}.photo`, "must be a string");
      ok = false;
    } else if (!PHOTO.test(item.photo)) {
      report(
        `${path}.photo`,
        `${JSON.stringify(item.photo)} must be a .jpg file name in lower-case letters, digits and hyphens`,
      );
      ok = false;
    }
  }
  return ok;
}

function checkTimes(item, path, report) {
  let startOk = false;
  let endOk = false;
  if ("start" in item) {
    if (typeof item.start === "string" && START.test(item.start)) startOk = true;
    else {
      report(
        `${path}.start`,
        `${JSON.stringify(item.start)} is not a valid HH:MM time between 00:00 and 23:59`,
      );
    }
  }
  if ("end" in item) {
    if (typeof item.end === "string" && END.test(item.end)) endOk = true;
    else {
      report(
        `${path}.end`,
        `${JSON.stringify(item.end)} is not a valid HH:MM time between 00:00 and 24:00 (a trailing + is allowed)`,
      );
    }
  }
  if (startOk && endOk && toMinutes(item.end) <= toMinutes(item.start)) {
    report(
      `${path}.end`,
      `${JSON.stringify(item.end)} must be later than start ${JSON.stringify(item.start)}`,
    );
  }
}

function stageIdsOf(event) {
  if (!isObject(event) || !Array.isArray(event.stages)) return null;
  return event.stages
    .filter((s) => isObject(s) && typeof s.id === "string" && s.id.length > 0)
    .map((s) => s.id);
}

/**
 * @param {unknown} program parsed content/program.json
 * @param {unknown} event parsed content/event.json (for the stage ids)
 * @returns {string[]} one message per problem; empty when the program is valid
 */
export function validateProgram(program, event) {
  const errors = [];
  const report = (path, problem) => errors.push(`program.json ${path}: ${problem}`);

  if (!isObject(program)) {
    report("(root)", "must be an object");
    return errors;
  }
  for (const key of Object.keys(program)) {
    if (key !== "lineup" && key !== "timetable") report("(root)", `unknown key ${JSON.stringify(key)}`);
  }

  const stageIds = stageIdsOf(event);
  const lists = {};
  for (const key of ["lineup", "timetable"]) {
    if (!(key in program)) report(key, "is required");
    else if (!Array.isArray(program[key])) report(key, "must be an array");
    else lists[key] = program[key];
  }

  (lists.lineup ?? []).forEach((item, i) => {
    checkItem(item, `lineup[${i}]`, LINEUP_KEYS, stageIds, report);
  });

  const lineupEmpty = Array.isArray(lists.lineup) && lists.lineup.length === 0;
  (lists.timetable ?? []).forEach((item, i) => {
    const path = `timetable[${i}]`;
    if (!isObject(item)) return report(path, "must be an object");
    checkItem(item, path, TIMETABLE_KEYS, stageIds, report);
    checkTimes(item, path, report);
    if (lineupEmpty && "name" in item) {
      report(`${path}.name`, "performer names need a published lineup (lineup is empty)");
    }
  });

  return sortByPath(errors);
}

// Keep messages in document order: (root) first, then lineup, then timetable, each by index.
function sortByPath(errors) {
  const rank = (msg) => {
    const m = msg.match(/^\S+ (\(root\)|lineup|timetable)(?:\[(\d+)\])?/);
    if (!m) return [0, 0];
    const section = { "(root)": 0, lineup: 1, timetable: 2 }[m[1]];
    return [section, m[2] === undefined ? -1 : Number(m[2])];
  };
  return errors
    .map((msg, order) => ({ msg, order, key: rank(msg) }))
    .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.order - b.order)
    .map((e) => e.msg);
}

/**
 * @param {unknown} event parsed content/event.json
 * @returns {string[]} one message per problem; empty when the event is valid
 */
export function validateEvent(event) {
  const errors = [];
  const report = (path, problem) => errors.push(`event.json ${path}: ${problem}`);

  if (!isObject(event)) {
    report("(root)", "must be an object");
    return errors;
  }

  if (!("siteUrl" in event)) report("siteUrl", "is required");
  else if (typeof event.siteUrl !== "string") report("siteUrl", "must be a string");
  else {
    let parsed = null;
    try {
      parsed = new URL(event.siteUrl);
    } catch {
      report("siteUrl", `${JSON.stringify(event.siteUrl)} is not a valid URL`);
    }
    if (parsed) {
      if (!event.siteUrl.startsWith("https://")) report("siteUrl", "must start with https://");
      if (!event.siteUrl.endsWith("/")) report("siteUrl", "must end with /");
    }
  }

  if (!Array.isArray(event.stages) || event.stages.length === 0) {
    report("stages", "must be a non-empty array");
  } else {
    event.stages.forEach((stage, i) => {
      if (!isObject(stage)) return report(`stages[${i}]`, "must be an object");
      for (const key of ["id", "channel"]) {
        if (typeof stage[key] !== "string" || stage[key].trim().length === 0) {
          report(`stages[${i}].${key}`, "must be a non-empty string");
        }
      }
    });
  }

  return errors;
}
