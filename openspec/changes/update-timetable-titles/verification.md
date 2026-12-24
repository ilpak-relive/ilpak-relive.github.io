# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 2.2 pass: `sh tools/layout-check.sh` → exit 0 at 2026-12-24T16:44:48Z
  > ok    /dist-layout/open/index.html             900px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1024px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1280px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > fonts loaded: IBM Plex Mono, Galmuri7
  > PASS
- 1.1 pass: `node --test tests/site.test.mjs` → exit 0 at 2026-12-24T16:44:56Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1582.1458
- 2.1 pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:44:59Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2849.6408
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:45:15Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2984.5391
- 1.1 pass: `node --test tests/site.test.mjs` → exit 0 at 2026-12-24T16:45:37Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1534.0029
- 2.1 pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:45:40Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2953.9916
- 2.2 pass: `sh tools/layout-check.sh` → exit 0 at 2026-12-24T16:45:42Z
  > ok    /dist-layout/open/index.html             900px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1024px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1280px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > fonts loaded: IBM Plex Mono, Galmuri7
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:45:47Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 3065.4864

## No RED

<!-- One line per task that adds no test: `- <task>: <why it has no failing run>`, or `None`. -->

- 1.1: 데이터만 바꾼다. 타임테이블 페이지 테스트는 `program.json`에서 읽은 값과 비교하므로 이전 시간표에서도 통과한다.
- 2.1: 기존 테스트를 돌리는 작업이다.
- 2.2: 레이아웃 검사와 화면 확인이다.

## Reuse Check

<!-- For each piece of general-purpose code the tasks add: what you searched, what you found, and what you used. `None` if there is none. -->

None

## Scenarios

<!-- One row per spec scenario: the test that checks it. -->

스펙 변경이 없다(`skip_specs: true`).

| Scenario | Test |
|---|---|

## Callers Evidence

<!-- One row per caller checked: the test or check that shows its output is as intended. -->

| Caller | Evidence |
|---|---|
| `validateProgram()` (빌드) | tests/site.test.mjs#content: the real program.json passes validation |
| `renderTimetable()` (`/timetable/`) | tests/site.test.mjs#content: the timetable page shows the real timetable and nothing else (publish-timetable) |
| `timetableTable()` / `timetableRows()` (`/timetable/`, 너비 900px 이상) | tests/site.test.mjs#content: the timetable page shows the real timetable and nothing else (publish-timetable); 1280px 캡처에서 네 세션이 순서대로 보이고 제목이 잘리지 않음 |
| `timetableListHtml()` / `timetableList()` (`/timetable/`, 너비 900px 미만) | tests/site.test.mjs#content: the timetable page shows the real timetable and nothing else (publish-timetable); 360px 캡처에서 네 세션이 순서대로 보이고 제목이 잘리지 않음 |
| `renderMain()` (`/`) | tests/unlock.test.mjs#main LINEUP.EXE window shows the act count and links to the lineup |
| `renderLineup()` (`/lineup/`) | tests/site.test.mjs#content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6) |
| `renderRewind()` (`/rewind/`) | tests/rewind.test.mjs 전체 통과 |
| `tests/layout/prepare.mjs` (로컬 레이아웃 검사) | 2.2의 `tools/layout-check.sh` 결과 `PASS` |

## Decisions Made For You

<!-- Each choice made without the user's answer, with its reason, or `None`. -->

None

## Deferred

<!-- Refactoring proposals (with what they would touch) and follow-ups, or `None`. -->

- `tools/layout-check.sh`는 Chrome 기본 경로가 macOS용이고 `python3`를 부른다. 이 Windows PC에서는 `CHROME`과 `python3`를 환경에서 맞춰 돌렸고, 스크립트는 고치지 않았다.
