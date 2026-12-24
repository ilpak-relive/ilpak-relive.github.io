# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 fail: `node --test '--test-name-pattern=a copy of the original|as binary' tests/rewind.test.mjs` → exit 1 at 2026-12-24T07:59:10Z
  >     actual: 'content/rewind.bin: binary: unspecified',
  >     expected: 'content/rewind.bin: binary: set',
  >     operator: 'strictEqual',
  >     diff: 'simple'
  >   }
- 1.1 pass: `node --test '--test-name-pattern=a copy of the original|as binary' tests/rewind.test.mjs` → exit 0 at 2026-12-24T07:59:44Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 83.5667
- 1.2 pass: `node --test --test-name-pattern=HTML tests/rewind.test.mjs` → exit 0 at 2026-12-24T07:59:45Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 128.4397
- 2.1 fail: `node --test --test-name-pattern=crypto: tests/rewind.test.mjs` → exit 1 at 2026-12-24T07:59:45Z
  > ℹ duration_ms 40.4836
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (36.631ms)
  >   'test failed'
- 2.2 fail: `node --test --test-name-pattern=tool: tests/rewind.test.mjs` → exit 1 at 2026-12-24T07:59:45Z
  > ℹ duration_ms 37.8968
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (34.1085ms)
  >   'test failed'
- 2.1 pass: `node --test --test-name-pattern=crypto: tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:00:09Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 1023.742
- 2.2 pass: `node --test --test-name-pattern=tool: tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:00:10Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 882.6914
- 2.3 pass: `sh -c 'echo '"'"'made up password 123'"'"' | node tools/encrypt-rewind.mjs C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/made-up.html --out C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/made-up.bin && test -s C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/made-up.bin'` → exit 0 at 2026-12-24T08:00:40Z
  > wrote C:\Users\junro\AppData\Local\Temp\claude\s\782988542628\scratchpad\made-up.bin (83 bytes)
- 3.1 fail: `node --test '--test-name-pattern=gate: (the right|shows|a wrong|an empty)' tests/rewind.test.mjs` → exit 1 at 2026-12-24T08:00:40Z
  > ℹ duration_ms 43.3324
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (39.4927ms)
  >   'test failed'
- 3.2 fail: `node --test '--test-name-pattern=gate: (a file|without)' tests/rewind.test.mjs` → exit 1 at 2026-12-24T08:00:41Z
  > ℹ duration_ms 47.6835
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (43.7612ms)
  >   'test failed'
- 3.1 pass: `node --test '--test-name-pattern=gate: (the right|shows|a wrong|an empty)' tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:00:52Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 548.1294
- 3.2 pass: `node --test '--test-name-pattern=gate: (a file|without)' tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:00:52Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 395.1485
- 4.1 fail: `node --test --test-name-pattern=build: tests/rewind.test.mjs` → exit 1 at 2026-12-24T08:01:33Z
  > ℹ duration_ms 44.2053
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (40.2788ms)
  >   'test failed'
- 4.2 fail: `node --test --test-name-pattern=page: tests/rewind.test.mjs` → exit 1 at 2026-12-24T08:01:33Z
  > ℹ duration_ms 43.3087
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (39.4482ms)
  >   'test failed'
- 4.3 fail: `node --test '--test-name-pattern=build failure:|content:' tests/rewind.test.mjs` → exit 1 at 2026-12-24T08:01:33Z
  > ℹ duration_ms 43.8773
  > ✖ failing tests:
  > test at tests\rewind.test.mjs:1:1
  > ✖ tests\rewind.test.mjs (40.0298ms)
  >   'test failed'
- 4.1 pass: `node --test --test-name-pattern=build: tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:01:56Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 278.7767
- 4.2 pass: `node --test --test-name-pattern=page: tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:01:56Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 214.7834
- 4.3 pass: `node --test '--test-name-pattern=build failure:|content:' tests/rewind.test.mjs` → exit 0 at 2026-12-24T08:01:56Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 1
  > ℹ todo 0
  > ℹ duration_ms 215.397
- 4.4 pass: `sh -c 'for f in index.html lineup/index.html timetable/index.html; do cmp C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/base-dist/$f C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/new-dist/$f && echo same $f || exit 1; done'` → exit 0 at 2026-12-24T08:02:15Z
  > same index.html
  > same lineup/index.html
  > same timetable/index.html
- 4.5 pass: `sh tools/layout-check.sh` → exit 0 at 2026-12-24T08:02:42Z
  > ok    /dist/index.html               900px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist/index.html              1024px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > ok    /dist/index.html              1280px terminal: 7 typed lines, text lines each [1, 1, 1, 1, 1, 1, 1]
  > fonts loaded: IBM Plex Mono, Galmuri7
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T08:05:21Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 1
  > ℹ todo 0
  > ℹ duration_ms 2758.5934
- 5.1 pass: `sh -c 'node --test tests/*.test.mjs && node tools/build.mjs'` → exit 0 at 2026-12-24T08:09:16Z
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2785.3993
  > built 4 pages
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T08:13:17Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2773.8931
- 5.2 pass: `node C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/e2e.mjs C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/new-dist 'C:/Program Files/Google/Chrome/Application/chrome.exe' C:/Users/junro/AppData/Local/Temp/claude/s/782988542628/scratchpad/shots` → exit 0 at 2026-12-24T08:13:27Z
  > offline                            LOAD FAILED // CHECK CONNECTION OR RELOAD
  > 360 scroll with message            360/360
  > back online, Enter again           슬라이드 1
  > storage/cookies                    0
  > exceptions                         []
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T08:13:30Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2757.5353

## No RED

<!-- One line per task that adds no test: `- <task>: <why it has no failing run>`, or `None`. -->

- 1.2: 저장소를 감시하는 테스트라 지금 저장소에서는 처음부터 통과한다. `content/송년회.html`을 잠깐 두어 그 이름을 알리며 실패하는 것을 따로 확인하고 지웠다.
- 2.3: 문서 작업이다. README의 명령을 지어낸 HTML과 `--out` 임시 경로로 실행해 파일이 만들어지는지 확인했다.
- 4.4: 이 change 전 커밋의 빌드와 새 빌드의 세 페이지를 `cmp`로 비교하는 확인이다.
- 4.5: 로컬 Chrome이 필요한 `tools/layout-check.sh` 실행이다.
- 5.1: 사용자가 자기 터미널에서 실제 파일을 암호화하는 작업이다. 그 파일로 전체 테스트와 빌드를 돌렸다.
- 5.2: 사용자가 로컬 서버에서 실제 비밀번호로 여섯 항목을 직접 확인하는 작업이다. 2026-12-24에 모두 잘 된다고 알려 주었다. `Test Runs`의 5.2 기록은 이와 별개로, 같은 항목을 지어낸 자료로 headless Chrome에서 돌린 것이다(저장소 밖 임시 스크립트).

## Reuse Check

<!-- For each piece of general-purpose code the tasks add: what you searched, what you found, and what you used. `None` if there is none. -->

- HTML 이스케이프, `<head>`, 배경, 창: `src/render.mjs`의 `escapeHtml`, `head`, `backdrop`, `osWindow`를 쓴다.
- 빌드 오류 보고: `tools/build.mjs`의 `ProgramError`를 쓴다.
- 공백 제거, 16진수, 해시, 비밀번호 입력: `src`, `tools`에서 `trim(`, `toString(16)`, `createHash`, `digest`, `readline`, `stdin`을 찾았다. `trim(`은 `src/validate.mjs`와 `tools/build.mjs`가 JSON 필드에 직접 쓰는 것뿐이고 나머지는 없다. Node 쪽은 `node:crypto`, `node:readline`을, 브라우저 쪽은 WebCrypto와 한 줄짜리 `hex`를 쓴다.

## Scenarios

<!-- One row per spec scenario: the test that checks it. -->

| Scenario | Test |
|---|---|
| 내비게이션으로 이동 | tests/site.test.mjs#all pages: navigation marks only the current page |
| 하위 경로 배포 | tests/site.test.mjs#all pages: internal links are relative and resolve inside the site (RF4) |
| 내비게이션에 없는 페이지 | tests/site.test.mjs#all pages: navigation marks only the current page, tests/rewind.test.mjs#page: nothing else in the site mentions the address |
| 주소를 직접 입력 | tests/rewind.test.mjs#build: the form names the file by its own hash (`rewind/index.html`이 배포본에 있음) |
| 다른 페이지에서 발견되지 않음 | tests/rewind.test.mjs#page: nothing else in the site mentions the address |
| 검색 엔진 비노출 | tests/rewind.test.mjs#page: head has noindex and its own title and address |
| 배포본에서 내용을 읽을 수 없음 | tests/rewind.test.mjs#page: no built file contains the deck's text |
| 원본 파일을 저장소에 복사한 경우 | tests/rewind.test.mjs#repo: a copy of the original deck is ignored by git |
| 맞는 비밀번호 | tests/rewind.test.mjs#gate: the right password opens the deck once; 지어낸 자료로 headless Chrome에서 `/rewind/#1`로 열림 |
| 틀린 비밀번호 | tests/rewind.test.mjs#gate: a wrong password says ACCESS DENIED, then another try reuses the file |
| 비밀번호 확인 중 | tests/rewind.test.mjs#gate: shows DECRYPTING... and ignores a second submit while busy |
| 새로 고침 | 지어낸 자료로 headless Chrome에서 확인: 새로 고치면 빈 비밀번호 화면이 나오고 localStorage, sessionStorage, 쿠키가 비어 있음 |
| 파일을 받지 못함 | tests/rewind.test.mjs#gate: a file that cannot be loaded is not a wrong password, and the next try fetches again (RF2) |
| 받은 파일이 손상됨 | tests/rewind.test.mjs#gate: a file that cannot be loaded is not a wrong password, and the next try fetches again (RF2) |
| JavaScript가 꺼짐 | tests/rewind.test.mjs#page: shows only the confirmed English copy, with a label and no name on the password field |
| 넘기기 | 지어낸 자료로 headless Chrome에서 확인: 화살표 키와 클릭으로 다음 장. 실제 자료는 5.2에서 사용자가 확인함 |
| 장 번호가 붙은 주소 | 지어낸 자료로 headless Chrome에서 확인: `/rewind/#5`가 5번 장으로 열림. 실제 자료는 5.2에서 사용자가 확인함 |
| 휴대폰에서 입력 화면 | `tools/layout-check.sh`(4.5), tests/site.test.mjs#css: every color in HTML, CSS and inline SVG is a palette color, tests/rewind.test.mjs#page: field and button are big enough for a phone |

## Impact Map Evidence

<!-- One row per Impact Map entry point: the test or code location that shows its action is done. -->

| Entry point | Evidence |
|---|---|
| `node tools/build.mjs` (`main()`) | tests/rewind.test.mjs#build: the form names the file by its own hash, tests/rewind.test.mjs#build failure: a missing or plaintext rewind.bin stops the build and keeps the old output |
| `.github/workflows/pages.yml` | 파일은 바뀌지 않음. tests/rewind.test.mjs#build failure: a missing or plaintext rewind.bin stops the build and keeps the old output |
| `tests/helpers.mjs` `buildInto()` | `content/rewind.bin` 없이 전체 테스트가 통과함 |
| `tests/validate.test.mjs`의 `build()`·CLI 호출 | tests/validate.test.mjs#build() and the CLI on bad input (고치지 않고 통과) |
| `tests/site.test.mjs`의 `dist/` 전체 검사(색, 초대 URL, Space Mono) | tests/site.test.mjs#css: every color in HTML, CSS and inline SVG is a palette color (고치지 않고 통과) |
| `tools/layout-check.sh`, `tests/layout/harness.html` | 4.5의 실행: `/dist/rewind/index.html`이 360~1280px에서 ok, 전체 PASS |
| `node tools/encrypt-rewind.mjs` (새 도구) | tests/rewind.test.mjs#tool: encrypts a deck and prints only the path and size, tests/rewind.test.mjs#tool: a refused run exits 1 with one line and keeps the old file (RF4) |
| `git add`, `git commit` | tests/rewind.test.mjs#repo: no HTML file besides the known four, so a renamed deck is caught (RF3) |
| `tools/render-og.sh` | 바뀌지 않음(`git diff`에 없음) |

## Decisions

<!-- One row per decision id: the tasks that implement it and the tests that prove it. -->

| Decision | Tasks | Tests |
|---|---|---|
| D1 | 5.1, 5.2 | tests/rewind.test.mjs#page: no built file contains the deck's text |
| D2 | 2.1 | tests/rewind.test.mjs#crypto: the file is what an independent PBKDF2 and AES-GCM implementation reads |
| D3 | 2.1, 2.2 | tests/rewind.test.mjs#crypto: password rules are 16 or more printable ASCII characters |
| D4 | 2.1, 3.1, 4.1 | tests/rewind.test.mjs#build: the page carries src/rewind.mjs as its only script |
| D5 | 3.1, 3.2, 5.2 | tests/rewind.test.mjs#gate: 로 시작하는 테스트 여섯 개 |
| D6 | 3.1, 5.2 | headless Chrome 확인: 같은 주소에서 열리고 `#5`, 화살표, 클릭이 동작하며 예외 없음 |
| D7 | 4.1, 4.2, 4.3 | tests/rewind.test.mjs#build: the form names the file by its own hash, tests/rewind.test.mjs#build failure: a missing or plaintext rewind.bin stops the build and keeps the old output |
| D8 | 4.1, 4.2, 4.4 | tests/rewind.test.mjs#page: shows only the confirmed English copy, with a label and no name on the password field |
| D9 | 2.2, 5.1 | tests/rewind.test.mjs#tool: 로 시작하는 테스트 다섯 개 |
| D10 | 1.1, 1.2 | tests/rewind.test.mjs#repo: 로 시작하는 테스트 네 개 |
| D11 | 1.2, 4.1, 4.2, 4.3, 4.5 | tests/rewind.test.mjs 전체, `tools/layout-check.sh` |
| D12 | 2.3 | README의 명령을 실행함(2.3) |

## Final Review

<!-- One row per finding. Handling: fixed (test), rebutted (evidence), deferred (proposal), or `Open: needs a design change`. -->

| Finding | Handling |
|---|---|
| None | - |

## Decisions Made For You

<!-- Each choice made without the user's answer, with its reason, or `None`. -->

- 암호화 도구는 `--out`이 원본과 같은 파일이면 거절한다. D9에 없는 경우지만 원본을 암호문으로 덮어쓰는 실수를 막는다.
- 암호화 도구의 사용법 오류는 받은 인자를 되풀이해 출력하지 않는다. 인자에 비밀번호를 잘못 넣었을 수 있다.

## Deferred

<!-- Refactoring proposals (with what they would touch) and follow-ups, or `None`. -->

None
