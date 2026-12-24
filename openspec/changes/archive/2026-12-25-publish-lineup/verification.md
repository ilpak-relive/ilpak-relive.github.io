# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 fail: `node --test '--test-name-pattern=publish-lineup D2' tests/validate.test.mjs` → exit 1 at 2026-12-24T14:29:36Z
  >     actual: [ 'program.json lineup[0].photo: unknown key' ],
  >     expected: [],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 2.1 fail: `node --test '--test-name-pattern=publish-lineup D3' tests/validate.test.mjs` → exit 1 at 2026-12-24T14:29:36Z
  >     actual: [ 'program.json lineup[0].photo: unknown key', 'program.json lineup[0].stage: is required', 'program.json lineup[1].photo: unknown key', 'program.json lineup[1].stage: is required' ],
  >     expected: [ 'program.json lineup[0].photo: a.jpg carries Exif or XMP data, which can hold the place it was taken; save it again without it', 'program.json lineup[1].photo: file not found at C:\\Users\\junro\\AppData\\Local\\Temp\\ilpak-photos-kBv8Ns\\photos\\b.jpg' ],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 1.1 pass: `node --test '--test-name-pattern=publish-lineup D2' tests/validate.test.mjs` → exit 0 at 2026-12-24T14:29:53Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 52.8235
- 2.1 pass: `node --test '--test-name-pattern=publish-lineup D3' tests/validate.test.mjs` → exit 0 at 2026-12-24T14:29:53Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 73.8645
- 3.1 fail: `node --test tests/unlock.test.mjs` → exit 1 at 2026-12-24T14:30:17Z
  >     actual: false,
  >     expected: true,
  >     operator: '==',
  >     diff: 'simple'
  >   }
- 3.2 fail: `node --test '--test-name-pattern=publish-lineup D5|css: title rules|palette color' tests/site.test.mjs` → exit 1 at 2026-12-24T14:30:17Z
  >     actual: '',
  >     expected: /aspect-ratio:\s*1;/,
  >     operator: 'match',
  >     diff: 'simple'
  >   }
- 3.1 pass: `node --test tests/unlock.test.mjs` → exit 0 at 2026-12-24T14:30:28Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 648.4567
- 3.2 pass: `node --test '--test-name-pattern=publish-lineup D5|css: title rules|palette color' tests/site.test.mjs` → exit 0 at 2026-12-24T14:30:29Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 158.5857
- 4.1 pass: `python C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/hashes.py` → exit 0 at 2026-12-24T14:30:51Z
  > 10 10 True
- 4.2 fail: `node --test '--test-name-pattern=^content: .*(real lineup|RF5)' tests/site.test.mjs` → exit 1 at 2026-12-24T14:30:52Z
  >     actual: [ 'bread.jpg', 'doki.jpg', 'hassium.jpg', 'kane.jpg', 'namgel.jpg', 'onggibot.jpg', 'root.jpg', 'rophi.jpg', 'savat.jpg', 'silvi.jpg' ],
  >     expected: [],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 4.3 fail: `node --test '--test-name-pattern=publish-lineup D7' tests/site.test.mjs` → exit 1 at 2026-12-24T14:30:52Z
  >     actual: false,
  >     expected: true,
  >     operator: '==',
  >     diff: 'simple'
  >   }
- 4.2 pass: `node --test '--test-name-pattern=^content: .*(real lineup|RF5)' tests/site.test.mjs` → exit 0 at 2026-12-24T14:31:11Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 440.2171
- 4.3 pass: `node --test '--test-name-pattern=publish-lineup D7' tests/site.test.mjs` → exit 0 at 2026-12-24T14:31:12Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 301.5094
- 5.1 pass: `sh C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/check51.sh` → exit 0 at 2026-12-24T14:32:39Z
  > ℹ tests 158
  > ℹ pass 158
  > ℹ fail 0
  > PASS
- 5.3 pass: `python C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/nicknames.py C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/deck/deck.txt` → exit 0 at 2026-12-24T14:32:42Z
  > 10 names, 28 files, hits: []
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T14:34:23Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 3013.3841
- 5.2 pass: `node C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/rendered.cjs` → exit 0 at 2026-12-24T14:34:42Z
  > ok 360px 11 cards in order, 10 photos decoded, photo box 158x158 initial box 158x158 W stages 0 [11 ACTS]
  > ok 1280px 11 cards in order, 10 photos decoded, photo box 244x244 initial box 244x244 W stages 0 [11 ACTS]
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T14:34:45Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2998.5888
- 4.2 pass: `node --test '--test-name-pattern=^content: .*(real lineup|RF5)' tests/site.test.mjs` → exit 0 at 2026-12-24T14:46:21Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 315.2188
- 5.2 pass: `node C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/rendered.cjs` → exit 0 at 2026-12-24T14:46:22Z
  > ok 360px 11 cards in order, 11 photos decoded, photo box 158x158 last box 158x158  stages 0 [11 ACTS]
  > ok 1280px 11 cards in order, 11 photos decoded, photo box 244x244 last box 244x244  stages 0 [11 ACTS]
- 5.1 pass: `sh C:/Users/junro/AppData/Local/Temp/claude/s/422046136606/scratchpad/check51.sh` → exit 0 at 2026-12-24T14:46:25Z
  > ℹ tests 158
  > ℹ pass 158
  > ℹ fail 0
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-24T14:46:28Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2746.5847

## No RED

- 4.1: 사진 파일과 `.gitattributes`만 더한다. 파일의 SHA-256을 design D1의 표와 비교해 확인했다.
- 5.1: 있는 테스트 전체와 레이아웃 검사를 돌린다.
- 5.2: 눈으로 보는 확인이다. headless Chrome으로 `/lineup/`과 `/`를 360px과 1280px에서 캡처했다. 카드 11장이 D1의 순서로 나오고, 사진 10장이 원래 색이며, WAF 자리의 `W`는 다른 사진과 크기가 같고, 카드에 스테이지가 없으며, 메인 창은 `[11 ACTS]`다.
- 5.3: 커밋할 파일에 한글 닉네임이 없는지 찾아보는 검사다.

## Reuse Check

- 파일 이름 검사: `src/validate.mjs`에서 `test(`와 정규식을 찾았다. 시각용 `START`, `END`만 있어 `PHOTO`를 같은 방식으로 더했다. 보고는 `checkItem()`의 `report`를 쓴다.
- 파일 읽기와 오류 보고: `tools/build.mjs`의 `loadDeck()`은 파일 하나를 읽고 첫 오류에서 멈춘다. 사진은 여러 문제를 모아야 해서 부르지 않고, `ProgramError`와 `ENOENT` 처리 방식을 따랐다.
- 이미지 형식 확인: `tests/helpers.mjs`의 `pngInfo()`는 테스트용이고 PNG만 읽는다. 앞 세 바이트를 비교하는 코드를 새로 썼다.
- base64: `src/`와 `tools/`에 쓰는 곳이 없어 `Buffer.toString("base64")`를 쓴다.
- HTML 이스케이프와 스테이지 표시: `escapeHtml()`, `stageLabel()`을 그대로 쓴다.

## Scenarios

| Scenario | Test |
|---|---|
| 사진이 있는 출연자 | tests/unlock.test.mjs#a card shows the act's own photo, silent for screen readers because the name follows; tests/site.test.mjs#css: lineup photos are square and keep their own colors (publish-lineup D5) |
| 사진이 없는 출연자 | tests/unlock.test.mjs#a card without a photo shows the first letter of the name in the photo's place; 크기는 5.2의 캡처 |
| 화면 낭독기로 읽음 | tests/unlock.test.mjs#a card shows the act's own photo, silent for screen readers because the name follows; tests/unlock.test.mjs#a card without a photo shows the first letter of the name in the photo's place |
| 잠긴 라인업 | tests/unlock.test.mjs#no built file holds an image from the lineup |
| 없는 사진 | tests/validate.test.mjs#a missing photo is reported with its place in the lineup |
| 사진이 아닌 파일 | tests/validate.test.mjs#every bad photo gets its own line (RF4) |
| 위치 정보가 든 사진 | tests/validate.test.mjs#every bad photo gets its own line (RF4); tests/validate.test.mjs#build() reads photos/ next to program.json and keeps the old output when one is bad (RF3) |
| 둘 다 잠금 | tests/site.test.mjs#lineup: no performer cards while locked; tests/site.test.mjs#timetable: no session rows or time ranges while locked |
| 라인업만 공개 | tests/unlock.test.mjs#lineup page shows every act in file order with its stage; tests/unlock.test.mjs#timetable page stays locked; tests/unlock.test.mjs#no session title or time range anywhere |
| 스테이지가 정해지지 않은 출연자 | tests/unlock.test.mjs#the stage shows only on the cards that have one |
| 시간표만 공개 | tests/unlock.test.mjs#timetable page shows time ranges and titles; tests/unlock.test.mjs#lineup page and main window stay locked |
| 잘못된 데이터 | tests/validate.test.mjs#throws ProgramError with every message and does not create outDir; tests/validate.test.mjs#CLI prints one error per line and exits with code 1 |
| 허용 색상만 사용 | tests/site.test.mjs#css: every color in HTML, CSS and inline SVG is a palette color |
| 배포본에서 내용을 읽을 수 없음 | tests/rewind.test.mjs#crypto: file format is magic, salt, IV, then ciphertext with its tag |
| 원본 파일을 저장소에 복사한 경우 | tests/rewind.test.mjs#repo: a copy of the original deck is ignored by git |
| 라인업에 공개한 것만 예외 | tests/site.test.mjs#content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6) |

## Impact Map Evidence

| Entry point | Evidence |
|---|---|
| `node tools/build.mjs` (`main()` → `build()`) | tests/validate.test.mjs#build() reads photos/ next to program.json and keeps the old output when one is bad (RF3) |
| `.github/workflows/pages.yml` | tests/validate.test.mjs#a file name that differs only in case is not found, on Windows too (RF1). 워크플로 파일은 고치지 않았다 |
| 브라우저의 `/lineup/` (`renderLineup()`) | tests/unlock.test.mjs#the stage shows only on the cards that have one |
| 브라우저의 `/` (`mainLineupWindow()`) | tests/unlock.test.mjs#main LINEUP.EXE window shows the act count and links to the lineup; 실제 빌드의 `dist/index.html`에 `[11 ACTS]` |
| 브라우저의 `/timetable/` (`renderTimetable()`) | tests/validate.test.mjs#the stage may be left out of a lineup item, but not out of a session |
| `content/program.json`을 손으로 고치는 사람 | tests/site.test.mjs#content: the README's program.json example is valid and shows a photo (publish-lineup D7) |
| `tests/validate.test.mjs`, `tests/unlock.test.mjs`, `tests/site.test.mjs` | tests/unlock.test.mjs#lineup page shows every act in file order with its stage |
| `tools/layout-check.sh`, `tests/layout/harness.html` | 5.1의 실행 결과 `PASS`. 두 파일은 고치지 않았다 |
| `/rewind/`, `node tools/encrypt-rewind.mjs` | 고치지 않았다. tests/rewind.test.mjs 전체 통과 |
| `tools/render-og.sh`, 링크 미리보기 | 고치지 않았다. tests/site.test.mjs#all pages: titles and Open Graph tags |
| 진행 중인 change `lock-event-site` | tasks.md의 `## Workflow follow-up` |

## Decisions

| Decision | Tasks | Tests |
|---|---|---|
| D1 | 4.1, 4.2, 5.3 | tests/site.test.mjs#content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6); 4.1과 5.3의 검사 |
| D2 | 1.1 | tests/validate.test.mjs#a photo is a lower-case .jpg file name, never a path; tests/validate.test.mjs#an empty lineup stage is not a way to leave it out |
| D3 | 2.1 | tests/validate.test.mjs#every bad photo gets its own line (RF4); tests/validate.test.mjs#a photo of exactly 64 KB is accepted |
| D4 | 3.1 | tests/unlock.test.mjs#photos are only inside the lineup page: no photo file is deployed |
| D5 | 3.1, 3.2 | tests/unlock.test.mjs#a card without a photo shows the first letter of the name in the photo's place; tests/site.test.mjs#css: lineup photos are square and keep their own colors (publish-lineup D5) |
| D6 | 4.1, 4.2 | tests/site.test.mjs#content: the lineup page shows the real lineup, and photos/ holds nothing else (publish-lineup D6); tests/site.test.mjs#content: an emptied lineup without a photos folder builds and locks again (publish-lineup RF5) |
| D7 | 4.3 | tests/site.test.mjs#content: the README's program.json example is valid and shows a photo (publish-lineup D7) |

## Final Review

| Finding | Handling |
|---|---|

지적 없음(`Verdict: pass`).

## Decisions Made For You

- `loadPhotos()`도 `tools/build.mjs`에서 내보낸다. D3은 `photoFiles()`만 내보낸다고 적었지만, 오류 문구를 사이트 전체를 빌드하지 않고 검사하기 위해서다. 동작은 같다.
- WAF의 사진(사용자의 추가 요청): design D1과 Context는 WAF에 사진이 없다고 적었지만, 구현과 최종 리뷰 뒤에 사용자가 사진을 주었다. 화면 캡처라서 닫기 버튼과 둥근 모서리가 빠지게 정사각형으로 자르고 256×256 JPG(`content/photos/waf.jpg`)로 저장했다. D1이 정한 형식 그대로 데이터만 더한 것이라 결정과 코드는 바뀌지 않았고, design.md는 승인된 때의 내용으로 둔다. 첫 글자를 보여 주는 동작은 픽스처 테스트가 계속 지킨다. 4.1과 5.2의 "사진 10장"과 `W`는 이 요청 전의 기록이다.
- README 예시의 두 번째 출연자는 `CHIIKAWA`다. 실제 참가자가 아닌, 사이트에 이미 있는 이름을 골랐다.

## Deferred

- 카드 위의 스테이지 띠(`ROOT // CH_01`, `HASSIUM // CH_02`)는 원래 있던 배치다. 카드에 스테이지가 없어 띠가 열 제목처럼 읽힐 수 있다. 스테이지가 정해지면 풀리는 문제라 고치지 않았다. 바꾸려면 `renderLineup()`과 "확정 스테이지 표시" 요구사항을 함께 고쳐야 한다.
