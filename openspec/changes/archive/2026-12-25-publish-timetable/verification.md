# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 pass: `node --test --test-name-pattern=publish-timetable tests/site.test.mjs` → exit 0 at 2026-12-24T16:12:18Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 997.5769
- 1.2 pass: `node --test '--test-name-pattern=publish-timetable|the real program.json passes validation' tests/site.test.mjs` → exit 0 at 2026-12-24T16:12:19Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1000.3743
- 1.3 pass: `node --test --test-name-pattern=README tests/site.test.mjs` → exit 0 at 2026-12-24T16:12:20Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 289.7855
- 2.1 pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:12:23Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2990.5678
- 2.2 pass: `sh tools/layout-check.sh` → exit 0 at 2026-12-24T16:12:32Z
  > ok    /dist-layout/open/index.html             900px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1024px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1280px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > fonts loaded: IBM Plex Mono, Galmuri7
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T16:13:11Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 3118.9906

## No RED

<!-- One line per task that adds no test: `- <task>: <why it has no failing run>`, or `None`. -->

- 1.1: 시간표를 보여 주는 화면 코드가 이미 있어, 테스트는 시간표가 비었을 때도 찼을 때도 통과해야 한다. 대신 저장소 밖 복사본에서 `renderTimetable()`과 정렬을 여섯 가지로 망가뜨려(표 순서, 목록 순서, 제목 누락, `rewind` 언급, 늘 잠김, 늘 공개) 모두 실패하는 것을 확인했다.
- 1.2: 데이터만 바꾼다. 1.1의 테스트는 파일에서 읽은 값과 비교하므로 빈 시간표에서도 통과한다.
- 1.3: 문서만 바꾼다.
- 2.1: 기존 테스트를 돌리는 작업이다.
- 2.2: 레이아웃 검사와 화면 확인이다.

## Reuse Check

<!-- For each piece of general-purpose code the tasks add: what you searched, what you found, and what you used. `None` if there is none. -->

- 표와 목록을 읽는 코드: `tests/`에서 `<table`, `tt-list`, `tbody`를 찾았다. `tests/unlock.test.mjs`에 `tableRows()`와 `listItems()`가 있어, 새로 만들지 않고 `tests/helpers.mjs`로 옮겨 두 테스트 파일이 함께 쓴다.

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
| `renderTimetable()` (`/timetable/`) | tests/site.test.mjs#content: the timetable page shows the real timetable and nothing else (publish-timetable); 2.2의 360px, 1280px 캡처에서 세 제목이 모두 보이고 `____`가 빈칸으로 읽힘 |
| `renderMain()` (`/`) | tests/site.test.mjs#main: LINEUP.EXE stays locked; tests/unlock.test.mjs#main LINEUP.EXE window shows the act count and links to the lineup |
| `renderLineup()` (`/lineup/`) | tests/site.test.mjs#content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6) |
| `renderRewind()` (`/rewind/`) | tests/rewind.test.mjs 전체 통과 |
| `tests/layout/prepare.mjs` (로컬 레이아웃 검사) | 2.2의 `tools/layout-check.sh` 결과 `PASS` |
| `tests/site.test.mjs`의 잠금 테스트 | tests/site.test.mjs#timetable: no session rows or time ranges while locked |

## Decisions Made For You

<!-- Each choice made without the user's answer, with its reason, or `None`. -->

- `tableRows()`와 `listItems()`를 옮기느라 `tests/unlock.test.mjs`도 바뀌었다. 옮긴 함수와 import만 다르고 기존 테스트의 검사 내용은 그대로다. 요소가 없을 때는 `assert` 대신 `Error`를 던진다(`helpers.mjs`는 `assert`를 쓰지 않는다).
- 실제 데이터 테스트에 더해, 같은 검사를 공개된 픽스처와 잠긴 픽스처로도 돌리는 테스트를 하나 두었다. 실제 파일이 어느 상태든 두 경우가 늘 검사된다.

## Deferred

<!-- Refactoring proposals (with what they would touch) and follow-ups, or `None`. -->

- `tools/layout-check.sh`는 Chrome 기본 경로가 macOS용이고 `python3`를 부른다. 이 Windows PC에서는 `CHROME`과 `python3`를 환경에서 맞춰 돌렸고, 스크립트는 고치지 않았다.
