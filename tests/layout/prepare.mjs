// Builds the pages tools/layout-check.sh measures into dist-layout/ (lock-event-site D7): the real
// content behind the tests' made-up password, as deployed in dist/ and with the event pages opened in open/.

import { build } from "../../tools/build.mjs";
import { buildInto, repoPath } from "../helpers.mjs";

await buildInto(build, {
  eventPath: repoPath("content/event.json"),
  programPath: repoPath("content/program.json"),
  dir: repoPath("dist-layout"),
});
