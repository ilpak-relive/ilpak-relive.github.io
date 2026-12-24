# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 fail: `node --test '--test-name-pattern=no stage|no card shows a stage' tests/unlock.test.mjs tests/site.test.mjs` → exit 1 at 2026-12-24T15:00:16Z
  >     actual: [ 'ALPHA.JPG TESTER_ALPHA', 'waf W waf', 'TESTER_BRAVO TESTER_BRAVO HASSIUM // CH_02' ],
  >     expected: [ 'ALPHA.JPG TESTER_ALPHA', 'waf W waf', 'TESTER_BRAVO TESTER_BRAVO' ],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 1.1 pass: `node --test '--test-name-pattern=no stage|no card shows a stage' tests/unlock.test.mjs tests/site.test.mjs` → exit 0 at 2026-12-24T15:00:29Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 266.3101
- 1.2 pass: `node --test '--test-name-pattern=timetable|table heads|narrow-screen|stage label|empty stage' tests/unlock.test.mjs tests/site.test.mjs` → exit 0 at 2026-12-24T15:00:30Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 497.7058
- 1.3 pass: `node --test '--test-name-pattern=publish-lineup D7' tests/site.test.mjs` → exit 0 at 2026-12-24T15:00:30Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 156.8715
- 1.4 pass: `sh C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/check51.sh` → exit 0 at 2026-12-24T15:00:34Z
  > ℹ tests 158
  > ℹ pass 158
  > ℹ fail 0
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T15:00:59Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 3012.2191

## No RED

- 1.2: 바뀌지 않아야 하는 타임테이블 페이지를 있는 테스트로 확인한다.
- 1.3: 문서만 고친다. README 예시는 있는 테스트가 검증한다.
- 1.4: 있는 테스트 전체와 레이아웃 검사, 화면 캡처다. 360px과 1280px의 라인업, 360px의 타임테이블을 캡처해 확인했다.

## Reuse Check

None

## Scenarios

| Scenario | Test |
|---|---|
| 스테이지 확인 | tests/site.test.mjs#timetable: title, subtitle, stage heads and locked window; tests/unlock.test.mjs#table heads are the time column and the stages |
| 라인업 페이지에는 스테이지가 없음 | tests/site.test.mjs#lineup: title and locked window, and no stage; tests/unlock.test.mjs#lineup page shows every act in file order, and no stage |
| 둘 다 잠금 | tests/site.test.mjs#lineup: no performer cards while locked; tests/site.test.mjs#timetable: no session rows or time ranges while locked |
| 라인업만 공개 | tests/unlock.test.mjs#lineup page shows every act in file order, and no stage; tests/unlock.test.mjs#timetable page stays locked; tests/unlock.test.mjs#no session title or time range anywhere |
| 스테이지가 정해지지 않은 출연자 | tests/unlock.test.mjs#no card shows a stage, whether the data has one or not |
| 시간표만 공개 | tests/unlock.test.mjs#timetable page shows time ranges and titles; tests/unlock.test.mjs#lineup page and main window stay locked |
| 잘못된 데이터 | tests/validate.test.mjs#throws ProgramError with every message and does not create outDir |
| 메인 제목 글자 | tests/site.test.mjs#css: title rules use Galmuri7 at whole-pixel sizes (replace-logo-and-title-font D5) |
| 하위 페이지 제목 글자 | tests/site.test.mjs#css: title rules use Galmuri7 at whole-pixel sizes (replace-logo-and-title-font D5) |
| 본문 글자는 그대로 | tests/site.test.mjs#css: title rules use Galmuri7 at whole-pixel sizes (replace-logo-and-title-font D5) |
| 글꼴을 불러오지 못할 때 | 글꼴과 대체 글꼴 규칙은 고치지 않았다. 1.4의 레이아웃 검사 `PASS` |

## Callers Evidence

| Caller | Evidence |
|---|---|
| `renderLineup()` (`/lineup/`) | tests/site.test.mjs#lineup: title and locked window, and no stage; tests/unlock.test.mjs#no card shows a stage, whether the data has one or not |
| `renderTimetable()` (`/timetable/`) | 고치기 전과 뒤의 `dist/timetable/index.html`이 바이트까지 같다. tests/site.test.mjs#timetable: title, subtitle, stage heads and locked window |
| `renderMain()` (`/`) | 고치기 전과 뒤의 `dist/index.html`이 바이트까지 같다 |

## Decisions Made For You

- 제목 옆의 `2 DISCORD STAGES`도 스테이지 안내라서 함께 뺐다. 그 자리에 다른 문구를 지어내지 않았다.
- 라인업 데이터의 `stage`는 계속 받는다. 데이터 형식을 바꾸지 않아도 화면에서 뺄 수 있다.

## Deferred

- `publish-lineup`을 먼저 아카이브한 뒤 이 change를 아카이브한다. 두 change가 같은 요구사항 "라인업·시간표 잠금과 공개"를 고친다.
