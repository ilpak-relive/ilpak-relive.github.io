# Verification

## Test Runs

<!-- Written by the osp helper's `test` command. Do not write these lines by hand. -->
- 1.1 fail: `node --test --test-name-pattern=theme: tests/rewind.test.mjs` → exit 1 at 2026-12-27T07:36:02Z
  >     actual: [],
  >     expected: [ '.slide:not(:has(.step:not(.shown)), :last-child)::after' ],
  >     operator: 'deepStrictEqual',
  >     diff: 'simple'
  >   }
- 1.1 pass: `node --test --test-name-pattern=theme: tests/rewind.test.mjs` → exit 0 at 2026-12-27T07:36:03Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 355.1974
- 2.1 pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-27T07:37:13Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2946.7773
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-27T07:37:16Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2792.0589
- 1.2 pass: `grep -c -F '.slide:not(:has(.step:not(.shown)), :last-child)::after' src/deck-theme.css` → exit 0 at 2026-12-27T07:37:27Z
  > 1
- 2.2 pass: `sh -c 'node "$E2E" "$DECK" . "$OUT" & p=$!; node "$E2E" "$DECK" . "$OUT" nofonts; r=$?; wait $p && [ $r = 0 ]'` → exit 0 at 2026-12-27T07:37:34Z
  > {"mode":"nofonts","slides":36,"lastSlide":36,"cueOnLast":false,"states":158,"cues":35,"backs":35,"bad":[],"over":[],"plexLoaded":0,"errs":[]}
  > PASS
  > {"mode":"fonts","slides":36,"lastSlide":36,"cueOnLast":false,"states":158,"cues":35,"backs":35,"bad":[],"over":[],"plexLoaded":61,"errs":[]}
  > PASS
- full pass: `node --test tests/assets.test.mjs tests/rewind.test.mjs tests/site.test.mjs tests/site-lock.test.mjs tests/unlock.test.mjs tests/validate.test.mjs` → exit 0 at 2026-12-27T07:37:37Z
  > ℹ fail 0
  > ℹ cancelled 0
  > ℹ skipped 0
  > ℹ todo 0
  > ℹ duration_ms 2782.2995

## No RED

<!-- One line per task that adds no test: `- <task>: <why it has no failing run>`, or `None`. -->

- 1.2: 문서만 바꾼다. 적은 `.slide`, `.step`, `.shown`이 `src/deck-theme.css`의 규칙에 있는 것을 확인했다.
- 2.1: 기존 테스트를 돌리는 작업이다.
- 2.2: 실제 발표 자료로 하는 브라우저 확인이다. 원본이 저장소 밖에 있어 자동 테스트로 남기지 않았다. 임시 폴더에서 지어낸 비밀번호로 원본을 암호화해 `build()`로 빌드하고, 로컬 Chrome(headless)에서 `/rewind/`를 열어 비밀번호를 넣은 뒤 `→` 키로 끝까지 넘겼다. 글꼴이 있을 때와 막았을 때 모두 36장, 158개 상태에서 표시와 장 넘김이 어긋난 곳이 0, 전환이 끝난 화면에서 표시와 겹친 내용이 0, JavaScript 예외가 0이었다. 장을 넘긴 직후 `←`로 돌아온 35번 모두 표시가 있었고, 마지막 장에는 없었다. 임시 파일은 지웠다.

## Reuse Check

<!-- For each piece of general-purpose code the tasks add: what you searched, what you found, and what you used. `None` if there is none. -->

None

## Scenarios

<!-- One row per spec scenario: the test that checks it. -->

| Scenario | Test |
|---|---|
| 펼칠 내용이 남음 | tests/rewind.test.mjs#theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue); 2.2의 브라우저 확인 |
| 마지막 단계까지 펼침 | tests/rewind.test.mjs#theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue); 2.2의 브라우저 확인 |
| 단계가 없는 장 | tests/rewind.test.mjs#theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue); 2.2의 브라우저 확인 |
| 이전 장으로 돌아감 | tests/rewind.test.mjs#theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue); 2.2의 브라우저 확인 |
| 마지막 장 | tests/rewind.test.mjs#theme: NEXT shows only when every step is out and a slide follows (show-next-slide-cue); 2.2의 브라우저 확인 |

## Callers Evidence

<!-- One row per caller checked: the test or check that shows its output is as intended. -->

| Caller | Evidence |
|---|---|
| `tools/build.mjs`의 `build()` (`/rewind/`) | tests/rewind.test.mjs#theme: the page keeps the fonts and src/deck-theme.css in one inert template |
| `src/render.mjs`의 `renderRewind` (`/rewind/`) | tests/rewind.test.mjs#page: shows only the confirmed English copy, with a label and no name on the password field |
| `src/rewind.mjs`의 브라우저 시작 코드 → `withTheme` (`/rewind/`) | 2.2의 브라우저 확인 |
| `src/render.mjs`의 `renderMain`, `renderLineup`, `renderTimetable` (세 페이지) | 고치지 않은 tests/site.test.mjs 전체 통과 |
| `tests/rewind.test.mjs`의 테마 테스트 (테스트) | tests/rewind.test.mjs#theme: palette colors only, LINE's dark mode colors only inside the chat room |

## Decisions Made For You

<!-- Each choice made without the user's answer, with its reason, or `None`. -->

None. 설계 때 정한 것은 design.md의 "묻지 않고 정한 것"에 있다.

## Deferred

<!-- Refactoring proposals (with what they would touch) and follow-ups, or `None`. -->

None
