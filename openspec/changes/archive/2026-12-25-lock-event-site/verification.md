# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 fail: `node --test '--test-name-pattern=^crypto:' tests/site-lock.test.mjs` → exit 1 at 2026-12-24T15:16:45Z
  > ℹ duration_ms 47.4622
  > ✖ failing tests:
  > test at tests\site-lock.test.mjs:1:1
  > ✖ tests\site-lock.test.mjs (42.5059ms)
  >   'test failed'
- 1.2 fail: `node --test '--test-name-pattern=^lock:' tests/site-lock.test.mjs` → exit 1 at 2026-12-24T15:16:45Z
  > ℹ duration_ms 49.3634
  > ✖ failing tests:
  > test at tests\site-lock.test.mjs:1:1
  > ✖ tests\site-lock.test.mjs (42.8882ms)
  >   'test failed'
- 1.1 pass: `node --test '--test-name-pattern=^crypto:' tests/site-lock.test.mjs` → exit 0 at 2026-12-24T15:16:46Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 633.6198
- 1.2 pass: `node --test '--test-name-pattern=^lock:' tests/site-lock.test.mjs` → exit 0 at 2026-12-24T15:16:56Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1203.7847
- 2.1 pass: `ls C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/index.html C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/lineup/index.html C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/timetable/index.html C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/rewind/index.html` → exit 0 at 2026-12-24T15:16:56Z
  > C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/index.html
  > C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/lineup/index.html
  > C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/rewind/index.html
  > C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/baseline/timetable/index.html
- 2.2 fail: `node --test '--test-name-pattern=^page:' tests/site-lock.test.mjs` → exit 1 at 2026-12-24T15:18:38Z
  >       at Test.run (node:internal/test_runner/test:1446:25)
  >       at Test.processPendingSubtests (node:internal/test_runner/test:1018:18)
  >       at Test.postRun (node:internal/test_runner/test:1588:19)
  >       at Test.run (node:internal/test_runner/test:1511:12)
  >       at async Test.processPendingSubtests (node:internal/test_runner/test:1018:7)
- 2.3 fail: `node --test '--test-name-pattern=^build:' tests/site-lock.test.mjs` → exit 1 at 2026-12-24T15:18:39Z
  > ℹ duration_ms 298.9148
  > ✖ failing tests:
  > test at tests\site-lock.test.mjs:1:1
  > ✖ tests\site-lock.test.mjs (293.8763ms)
  >   'test failed'
- 2.2 pass: `node --test '--test-name-pattern=^page:' tests/site-lock.test.mjs` → exit 0 at 2026-12-24T15:19:05Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 617.2723
- 2.3 pass: `node --test '--test-name-pattern=^build:' tests/site-lock.test.mjs` → exit 0 at 2026-12-24T15:19:07Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1211.7701
- 2.4 fail: `node --test '--test-name-pattern=^plaintext:|^css: every color' tests/site-lock.test.mjs tests/site.test.mjs` → exit 1 at 2026-12-24T15:19:24Z
  >     actual: [ '#FF0000' ],
  >     expected: [],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 2.4 pass: `node --test '--test-name-pattern=^plaintext:|^css: every color' tests/site-lock.test.mjs tests/site.test.mjs` → exit 0 at 2026-12-24T15:19:25Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 662.1999
- 4.1 fail: `node --test '--test-name-pattern=^workflow:' tests/site-lock.test.mjs` → exit 1 at 2026-12-24T15:20:04Z
  >     actual: undefined,
  >     expected: 1,
  >     operator: 'strictEqual',
  >     diff: 'simple'
  >   }
- 4.1 pass: `node --test '--test-name-pattern=^workflow:' tests/site-lock.test.mjs` → exit 0 at 2026-12-24T15:20:14Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 658.5072
- 3.1 pass: `sh tools/layout-check.sh` → exit 0 at 2026-12-24T15:20:16Z
  > ok    /dist-layout/open/index.html             900px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1024px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist-layout/open/index.html            1280px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > fonts loaded: IBM Plex Mono, Galmuri7
  > PASS
- 4.2 pass: `python C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/term.py` → exit 0 at 2026-12-24T15:22:45Z
  > [('powershell.exe', True), ('git-bash', True)]
- 5.1 pass: `node C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad/browser.mjs C:/Users/junro/orca/ilpak-relive.github.io C:/Users/junro/AppData/Local/Temp/claude/s/521190364279/scratchpad` → exit 0 at 2026-12-24T15:22:58Z
  > ok   no JavaScript / "LOGIN.EXE\n×\n\nJAVASCRIPT IS REQUIRED"
  > ok   no JavaScript /lineup/ "LOGIN.EXE\n×\n\nJAVASCRIPT IS REQUIRED"
  > ok   no JavaScript /timetable/ "LOGIN.EXE\n×\n\nJAVASCRIPT IS REQUIRED"
  > ok   no exceptions
  > ALL OK
- 5.2 pass: `gh secret list` → exit 0 at 2026-12-24T15:23:06Z
  > SITE_PASSWORD	2026-12-24T11:39:59Z
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T15:24:37Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 3319.4845

## No RED

<!-- One line per task that adds no test: `- <task>: <why it has no failing run>`, or `None`. -->

- 2.1: 바꾸기 전 빌드 결과를 기준으로 남기는 일이라 실패할 테스트가 없다.
- 3.1: 레이아웃 검사 도구가 재는 페이지를 바꾸는 일이라, 그 도구의 통과로 확인한다.
- 4.2: 문서다. 적힌 명령을 README에서 그대로 꺼내 실제 PowerShell과 Git Bash 터미널에서 실행해 확인했다.
- 5.1: 구현이 끝난 사이트를 실제 Chrome으로 확인하는 일이다.
- 5.2: 사용자가 secret을 등록하는 일이다. 이름만 조회했고 값은 보지 않았다.

## Reuse Check

<!-- For each piece of general-purpose code the tasks add: what you searched, what you found, and what you used. `None` if there is none. -->

`btoa|atob|base64|importKey|deriveBits|localStorage|trim()|x20-|getRandomValues`를 `src/`, `tools/`, `tests/`에서 찾았다.

- 비밀번호 다듬기와 규칙, PBKDF2와 AES-GCM: `src/rewind.mjs`의 `normalisePassword`, `passwordProblem`, `cipherFor`가 있다. `rewind` 글자를 세 페이지에 넣을 수 없고 솔트, 형식, 최소 길이가 달라 design D4대로 쓰지 않았다.
- base64: `tools/build.mjs`는 Node의 `Buffer`를 쓴다. 브라우저에서도 도는 파일이라 쓸 수 없어 `btoa`, `atob`를 썼다.
- 화면: `src/render.mjs`의 `head`, `backdrop`, `osWindow`, `escapeHtml`을 썼고, 비밀번호 폼은 `passwordForm`으로 뽑아 `/rewind/`와 함께 쓴다.
- 테스트의 파일 훑기: `site`와 `rewind` 테스트에 따로 있던 `filesUnder`를 `tests/helpers.mjs` 하나로 모았다.

## Scenarios

<!-- One row per spec scenario: the test that checks it. -->

| Scenario | Test |
|---|---|
| 맞는 비밀번호 | `tests/site-lock.test.mjs` `lock: the right password opens the page once and saves only the key (RF2)`; 5.1의 브라우저 확인(Enter와 버튼, 주소와 방문 기록 그대로, 부팅이 0ms부터 시작) |
| 틀린 비밀번호 | `tests/site-lock.test.mjs` `lock: a wrong password says ACCESS DENIED, saves nothing, then another try works`; 5.1의 브라우저 확인 |
| 비밀번호 확인 중 | `tests/site-lock.test.mjs` `lock: shows DECRYPTING... and ignores a second submit while busy`; 5.1의 브라우저 확인 |
| 하위 페이지로 바로 들어옴 | `tests/site-lock.test.mjs` `build: every event page is deployed as a payload that the password opens`; 5.1의 브라우저 확인(첫 방문의 세 주소) |
| 페이지 소스 보기 | `tests/site-lock.test.mjs` `plaintext: no deployed file holds page copy, names, titles, times or the password (RF4)`; `tests/unlock.test.mjs` `photos are only inside the lineup page: no photo file is deployed` |
| 비밀번호 없이 빌드 | `tests/site-lock.test.mjs` `build: a missing or unusable password stops the build and keeps the old output (RF1)`, `build: the CLI reads SITE_PASSWORD and exits 1 without it (RF1)` |
| 페이지 이동 | `tests/site-lock.test.mjs` `lock: a remembered key opens the page without showing the screen`; 5.1의 브라우저 확인(이동, 뒤로 가기, 새로 고침 동안 화면이 한 번도 보이지 않음) |
| 다시 방문 | `tests/site-lock.test.mjs` `lock: a remembered key opens the page without showing the screen`; 5.1의 브라우저 확인(탭을 닫고 새 탭에서 엶) |
| 사이트를 다시 배포함 | `tests/site-lock.test.mjs` `crypto: one password always gives one key; spaces and line breaks around it do not matter (RF2)`, `crypto: every encryption uses a new IV` |
| 비밀번호가 바뀜 | `tests/site-lock.test.mjs` `lock: no key, an old password's key or a broken value asks again without a message (RF5)`; 5.1의 브라우저 확인(다른 비밀번호로 만든 빌드로 바꿈) |
| 휴대폰에서 입력 화면 | `tests/site-lock.test.mjs` `page: shows only the confirmed English copy, and the title and payload it was given`; `tests/site.test.mjs` `css: every color in HTML, CSS and inline SVG is a palette color`; `tools/layout-check.sh`(360~1280px); 5.1의 브라우저 확인(360, 1280, 1440px) |
| 잠긴 링크의 미리보기 | `tests/site.test.mjs` `all pages: titles and Open Graph tags`, `all pages: robots noindex, nofollow`, `all pages: one SVG favicon link, relative to the page (add-favicon)` |
| 열 수 없는 브라우저 | `tests/site-lock.test.mjs` `lock: without crypto.subtle it says UNSUPPORTED BROWSER at once` |
| 날짜·시간·장소 확인 | `tests/site.test.mjs` `main: time, venue and invite lines`, `main: guide section 7 copy is present verbatim` |
| 행사명의 텍스트 제공 | `tests/site.test.mjs` `main: <h1> and <title> carry the event name` |
| JavaScript 없이도 정보 표시 | `tests/site-lock.test.mjs` `page: without JavaScript a notice stands outside the hidden window, with no field`; 5.1의 브라우저 확인(스크립트를 끄고 세 주소) |
| 새 행사 로고 표시 | `tests/site.test.mjs` `main: <h1> and <title> carry the event name` |

## Impact Map Evidence

<!-- One row per Impact Map entry point: the test or code location that shows its action is done. -->

| Entry point | Evidence |
|---|---|
| `node tools/build.mjs` (`main()`) | `tools/build.mjs`의 `build()`; `tests/site-lock.test.mjs` `build: the CLI reads SITE_PASSWORD and exits 1 without it (RF1)` |
| `.github/workflows/pages.yml` | `tests/site-lock.test.mjs` `workflow: only the Build step gets the password, from the repository secret` |
| 브라우저의 `/`, `/lineup/`, `/timetable/` | `src/site-lock.mjs`의 `startSiteLock()`; `tests/site-lock.test.mjs`의 `lock:` 테스트; 5.1의 브라우저 확인 |
| 브라우저의 `/rewind/` | 바꾸기 전 빌드와 HTML 14,837바이트가 같다(2.1과 비교). 5.1에서 사이트 비밀번호를 거부하고, 지어낸 자료가 열린다 |
| 링크 미리보기 봇 | `tests/site.test.mjs` `all pages: titles and Open Graph tags`가 배포되는 HTML도 본다 |
| `tests/helpers.mjs` `buildInto()` (`site`, `unlock`, `rewind` 테스트) | `tests/helpers.mjs`의 `buildInto()`; 전체 테스트 |
| `tests/validate.test.mjs`, `tests/rewind.test.mjs`의 직접 `build()`와 CLI 호출 | `tools/build.mjs`가 비밀번호를 마지막에 검사한다. 두 테스트의 기대 메시지를 고치지 않고 통과한다 |
| `tools/layout-check.sh`, `tests/layout/harness.html` | 3.1 실행: 다섯 페이지, 다섯 너비에서 `PASS` |
| `node tools/encrypt-rewind.mjs` | 바꾸지 않았다. `tests/rewind.test.mjs`의 `tool:` 테스트가 통과한다 |
| `tools/render-og.sh` | 바꾸지 않았다. `tests/site.test.mjs` `assets: og-image.png in the build is a 1200x630 PNG` |

## Decisions

<!-- One row per decision id: the tasks that implement it and the tests that prove it. -->

| Decision | Tasks | Tests |
|---|---|---|
| D1 | 2.3, 4.1 | `build: every event page is deployed as a payload that the password opens`, `workflow: only the Build step gets the password, from the repository secret` |
| D2 | 1.1, 2.3 | `crypto: password rules are 6 or more printable ASCII characters`, `build: a missing or unusable password stops the build and keeps the old output (RF1)` |
| D3 | 1.1, 2.3 | `crypto: an independent PBKDF2 and AES-GCM implementation reads the payload`, `crypto: every encryption uses a new IV` |
| D4 | 1.2, 2.2, 2.3, 2.4, 5.1 | `tests/site-lock.test.mjs`의 `page:` 테스트, 5.1. 연 세 페이지와 `/rewind/`의 HTML은 2.1의 기준과 바이트까지 같다 |
| D5 | 1.2, 5.1 | `tests/site-lock.test.mjs`의 `lock:` 테스트, 5.1 |
| D6 | 2.3, 2.4, 4.1 | `plaintext:` 테스트. 문구, 이름, 시간대, 비밀번호를 하나씩 일부러 넣었을 때 모두 실패했다 |
| D7 | 3.1 | `tools/layout-check.sh` |
| D8 | 4.2, 5.2 | README의 명령 두 개를 터미널에서 실행, `gh secret list` |

## Final Review

<!-- One row per finding. Handling: fixed (test), rebutted (evidence), deferred (proposal), or `Open: needs a design change`. -->

| Finding | Handling |
|---|---|
| 지적 없음 (Verdict: pass) | 처리할 것이 없다 |

## Decisions Made For You

<!-- Each choice made without the user's answer, with its reason, or `None`. -->

- `tests/unlock.test.mjs`의 사진 검사도 배포본과 연 사본을 모두 보게 했다. D6은 이 검사를 이름으로 적지 않았지만, 고치지 않으면 암호문만 훑어 아무것도 보지 못한다.
- `tools/layout-check.sh`가 찍는 페이지 이름 칸을 28자에서 38자로 넓혔다. 새 경로가 길어 줄이 어긋난다.
- README의 로컬 빌드 명령은 한 줄로 썼다. 여러 줄을 한꺼번에 붙여 넣으면 다음 줄이 비밀번호로 들어갈 수 있다.

## Deferred

<!-- Refactoring proposals (with what they would touch) and follow-ups, or `None`. -->

- push와 배포 뒤 확인: 사용자가 요청하면 `main`에 push하고 PC와 휴대폰(iPhone Safari, 카카오톡 인앱 브라우저)에서 확인한다.
- 아카이브한 뒤 `event-info-page` 메인 spec의 Purpose에 있는 "공개 안내 사이트"를 비밀번호로 여는 안내 사이트로 고친다.
