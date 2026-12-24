# Design

## Context

배경과 범위는 proposal.md에 있다. 설계를 좌우하는 현재 상태는 다음과 같다.

- `content/program.json`의 `lineup`은 빈 배열이다. 항목이 하나라도 있으면 `tools/build.mjs`가 `lineupLocked`를 거짓으로 두어 `/lineup/`에 카드가, 메인의 `LINEUP.EXE` 창에 `[N ACTS]`가 나온다. 카드 마크업은 `src/render.mjs`의 `lineupCard()`, 모양은 `src/styles.css`의 `.lineup-grid`와 `.card`(900px 미만 2열, 이상 4열)다.
- `src/validate.mjs`의 `validateProgram()`은 파일을 읽지 않는 순수 함수다. 라인업 항목은 `name`, `stage`(필수), `file`(선택)만 받고 한글과 48자 초과를 막는다. `build()`는 모든 검사를 마친 뒤에야 `dist/`를 지운다.
- 저장소는 공개이고, npm 패키지와 `package.json`이 없다. 이미지 도구도 없다. CI는 Linux와 Node 22, 사용자의 컴퓨터는 Windows다.
- 발표 자료에 든 멤버 사진은 10장이다. 모두 256×256 JPEG, 4.7~21.7KB, 합계 약 155KB이고 JFIF 머리글만 있다(Exif, XMP, ICC 없음). WAF는 사진이 없고 발표 자료도 머리글자로 보여 준다. BREAD의 사진은 LINE의 기본 사람 아이콘이다.
- `src/styles.css`에는 `filter`, `image-rendering`, 전역 `img` 규칙이 없다. 카드의 조상에 걸린 `opacity`도 없다.
- 진행 중인 `lock-event-site`(구현 전)는 세 페이지의 HTML을 통째로 암호화한다. HTML 밖의 파일은 암호화하지 않는다.

## Goals / Non-Goals

**Goals:**

- 라인업 페이지에서 참가자 11명을 이름과 사진으로 알아볼 수 있다.
- 나중에 사진이나 스테이지를 더하는 일이 `program.json`과 사진 파일만 고치는 일로 끝난다.
- 잘못된 사진은 배포되기 전에, 어느 항목이 왜 문제인지와 함께 걸린다.

**Non-Goals:**

- 이름과 사진을 숨기는 일. 사용자가 공개를 골랐다.
- 빌드가 사진을 줄이거나 자르거나 메타데이터를 지우는 일. 의존성이 생긴다.
- 메인 페이지의 티저 문구(`TEASER_01`, `70%`, `MORE INFO COMING SOON`)를 다음 티저로 바꾸는 일

## Decisions

### D1: 참가자와 데이터

`content/program.json`의 `lineup`에 11명을 발표 자료의 `MEMBERS` 순서로 넣는다. 철자는 사용자가 정했다.

| 순서 | name | file | photo | 사진의 SHA-256 앞 12자리 |
|---|---|---|---|---|
| 1 | HASSIUM | HASSIUM.JPG | hassium.jpg | `6af63a5a472f` |
| 2 | KANE | KANE.JPG | kane.jpg | `9697c2d81fd6` |
| 3 | SAVAT | SAVAT.JPG | savat.jpg | `9e20b8fa0b27` |
| 4 | ROOT | ROOT.JPG | root.jpg | `040baa6c2220` |
| 5 | NAMGEL | NAMGEL.JPG | namgel.jpg | `dc5469061586` |
| 6 | DOKI | DOKI.JPG | doki.jpg | `12bd56b15af3` |
| 7 | ONGGIBOT | ONGGIBOT.JPG | onggibot.jpg | `98a0ddbd49c0` |
| 8 | ROPHI | ROPHI.JPG | rophi.jpg | `4b6ab13b40ab` |
| 9 | SILVI | SILVI.JPG | silvi.jpg | `394b4d273737` |
| 10 | BREAD | BREAD.JPG | bread.jpg | `7eddc875b43a` |
| 11 | WAF | 없음 | 없음 | 없음 |

- `stage`는 아무에게도 적지 않는다. 저장소에도 발표 자료에도 배정이 없고, 사용자가 비우기로 골랐다. `timetable`은 빈 배열 그대로다.
- `file`은 카드 제목 표시줄의 글자다. 없으면 이름이 두 번 나오므로 사진 파일명을 대문자로 적는다. WAF는 사진이 없어 지어내지 않고 비우며, 제목 표시줄에 `WAF`가 나온다.
- 발표 자료의 한글 닉네임은 예외에 들지 않는다. 커밋하는 파일(데이터, 코드, 테스트, 이 change의 문서)에 쓰지 않는다. 그래서 위 표는 어느 사진인지를 이름 대신 SHA-256으로 적는다.

버린 대안: 스테이지를 임의로 나눠 적기. `content/README.md`의 "확정된 값만 넣는다"를 어긴다.

### D2: 라인업 항목의 형식

`src/validate.mjs`의 `LINEUP_KEYS`를 `{ name: true, stage: false, file: false, photo: false }`로 바꾼다. 시간표의 `stage`는 필수로 둔다.

- `stage`가 있으면 지금과 같은 검사를 받는다. 빈 문자열은 존재하지 않는 스테이지라서 실패한다. 비우려면 키를 뺀다.
- `photo`는 `content/photos/` 안의 파일 이름이다. `/^[a-z0-9-]+\.jpg$/`에 맞아야 하고, 아니면 `program.json lineup[2].photo: "Kane.JPG" must be a .jpg file name in lower-case letters, digits and hyphens`를 보고한다. 문자열이 아니면 지금 있는 `must be a string`을 쓴다. 경로 구분자와 `..`가 들어갈 수 없어 폴더 밖을 읽지 못한다.
- 형식은 JPG 하나다. PNG와 WebP는 메타데이터를 담는 자리가 서로 달라 검사가 형식마다 필요하고, 지금 사진은 모두 JPEG다. 받은 사진이 다른 형식이면 JPG로 저장해 넣는다.

### D3: 빌드가 사진을 읽어 검사한다

`tools/build.mjs`에 `loadPhotos(lineup, dir)`를 더한다. `photo`가 있는 항목마다 파일을 읽어 `data:image/jpeg;base64,...`를 `photoUrl`로 붙인 새 항목 배열을 돌려준다. `dir`은 `join(dirname(programPath), "photos")`다. 실제 데이터는 `content/photos/`, 테스트는 자기 임시 폴더를 쓰며 새 옵션이 필요 없다.

`loadContent()`가 통과한 뒤, `loadDeck()` 앞에서 부른다. 문제를 모두 모아 `ProgramError` 하나로 던지므로 `dist/`를 지우기 전에 멈추고 이전 결과가 남는다. 항목마다 위에서부터 처음 걸린 하나를 보고한다.

| 조건 | `program.json lineup[i].photo: ` 뒤의 문구 |
|---|---|
| 폴더 목록에 대소문자까지 같은 이름이 없음 | `file not found at <dir>/<photo>` |
| 읽을 수 없음(폴더이거나 권한이 없음) | `cannot read <dir>/<photo> (<오류 코드>)` |
| 앞 세 바이트가 `FF D8 FF`가 아님 | `<photo> is not a JPEG image` |
| `Exif\0\0` 또는 `http://ns.adobe.com/xap/1.0/`이 들어 있음 | `<photo> carries Exif or XMP data, which can hold the place it was taken; save it again without it` |
| 65,536바이트 초과 | `<photo> is larger than 64 KB (<바이트 수> bytes); resize it to about 256x256` |

- 폴더 목록은 `tools/build.mjs`가 내보내는 `photoFiles(dir)`로 얻는다. `readdir(dir)`의 결과를 정렬해 돌려주고, 폴더가 없으면(`ENOENT`) 빈 배열을 돌려준다. git은 빈 폴더를 저장하지 않아 사진을 모두 지우면 CI에는 `content/photos/`가 없다. 이름은 이 목록과 비교한다. `readFile`만 쓰면 Windows에서는 `KANE.JPG`가 `kane.jpg`로 열려 통과하고 Linux CI에서 실패한다.
- 메타데이터는 파일 전체에서 바이트 문자열을 찾는다. JPEG 세그먼트를 해석하는 것보다 단순하고, 우연히 걸려도 다시 저장하면 되는 쪽으로 틀린다. 위치는 Exif뿐 아니라 XMP에도 담긴다(https://exiftool.org/geotag.html).
- 64KB 제한은 페이지 하나에 사진을 모두 넣기(D4) 때문에 둔다. 지금 가장 큰 사진의 세 배다.
- 회전 정보는 따로 다루지 않는다. 회전은 Exif에 있고 Exif가 있는 사진은 거절된다. README가 바로 세운 뒤 정보 없이 저장하라고 안내한다.

### D4: 사진을 라인업 페이지의 HTML에 넣는다

카드는 `<img src="data:image/jpeg;base64,...">`로 사진을 보여 주고, `dist/`에 사진 파일을 만들지 않는다.

- `lock-event-site`가 나중에 구현되면 페이지 HTML과 함께 사진도 암호화된다. 따로 둔 파일은 잠금 밖에 평문으로 남아, 비밀번호 없이 주소로 열린다.
- 라인업이 가리키는 사진만 배포된다. 폴더째 복사할 때처럼 쓰지 않는 사진이 새어 나가지 않는다(https://gohugo.io/content-management/build-options/). 라인업이 비면 사진도 없다.
- 라인업 HTML이 약 210KB가 된다. 사진을 따로 받아도 양은 비슷하고, 요청 10개가 준다. 방문마다 다시 받는 것은 받아들인다.

버린 대안: `dist/assets/`에 해시 이름으로 두기. 캐시는 나아지지만 위의 잠금 문제가 남는다.

### D5: 카드의 마크업과 모양

`src/render.mjs`의 `lineupCard()`가 제목 표시줄과 `.card-body` 사이에 사진 자리를 넣는다.

- 사진이 있으면 `<img class="card-photo" src="<photoUrl>" alt="" width="256" height="256">`. 이름이 바로 아래에 글자로 있으므로 `alt`는 비운다.
- 없으면 `<p class="card-photo card-initial" aria-hidden="true">W</p>`. 글자는 `name`의 첫 문자를 대문자로 바꾼 것이며 `escapeHtml`을 거친다. 첫 문자는 `[...name][0]`으로 얻는다.
- `stage`가 없으면 `<p class="card-stage">`를 만들지 않는다. 있으면 지금과 같다.
- `.card-photo`: `display: block; width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; border-bottom: 1px solid var(--outline)`. `filter`나 `image-rendering`은 쓰지 않아 원래 색이 보인다.
- `.card-initial`: `display: flex`로 가운데 정렬, `margin: 0`, `background-color: var(--surface-container-high)`, `color: var(--primary)`, `font-family: var(--font-display)`, `font-size: 64px; line-height: 64px; font-weight: 400; letter-spacing: 0`. 제목 글꼴 규칙(8px의 배수)을 지킨다.
- `.card-stage`가 없는 카드의 `.card-body`는 이름만 담는다. 격자의 `align-items: stretch`가 높이를 맞춘다.
- 카드 순서는 데이터 순서다. 11명이라 마지막 줄에 빈칸이 남는데(2열 1칸, 4열 1칸) 그대로 둔다.

사진 색을 원래대로 두는 것은 사용자의 선택이다. 비주얼 가이드 5절은 사진을 금지하므로 그 줄에 `(예외: 라인업의 출연자 프로필 사진)`을 덧붙인다.

ONGGIBOT의 사진에는 한글 자막이 그려져 있다. 영어 전용 규칙은 표시 텍스트와 미리보기 문구에 대한 것이라 그림 속 글자에는 적용하지 않는다.

### D6: 사진 파일과 공개 범위를 지키는 검사

사진 10장은 발표 자료 원본에서 꺼낸 바이트 그대로 `content/photos/`에 D1의 이름으로 넣고, D1의 SHA-256과 맞는지 확인한다. 원본은 사용자의 바탕 화면에 있는 `ILPAK_Rewind_2026.html`이고, 사진은 그 안의 `ASSETS` 객체에서 키가 `members/`로 시작하는 `data:image/jpeg;base64` 값 10개다. base64를 푼 뒤 SHA-256으로 어느 이름인지 정한다. 원본이 없으면 사용자에게 위치를 묻는다(비밀번호는 묻지 않는다). 꺼내는 일은 한 번뿐이라 도구를 저장소에 두지 않고, 원본 HTML은 저장소 밖에서 읽기만 한다. `.gitattributes`에 `content/photos/*.jpg binary`를 더해 줄바꿈 변환을 막는다.

`tests/site.test.mjs`의 실제 데이터 검사를 넓힌다.

- 실제 `content/program.json`으로 `buildInto`가 성공하고, 라인업 페이지의 카드 수와 이름이 `lineup`과 같다. `lineup`이 비었으면 카드가 없고 잠금 표시가 보인다.
- `content/photos/`의 파일 목록이 `lineup`의 `photo` 목록과 정확히 같다. 목록은 `photoFiles()`(D3)로 얻으므로, 라인업을 비우고 폴더가 사라진 상태에서도 통과한다. 라인업에 없는 사람의 사진이 남아 있으면 실패한다. `rewind-page` spec의 예외가 폴더가 아니라 공개된 항목 하나하나에만 걸리게 하는 장치다.

이름을 테스트에 못 박지 않는다. 데이터만 고쳐도 테스트가 깨지기 때문이다.

### D7: 사용법 문서

`content/README.md`를 고친다: `program.json`은 라인업이 공개되고 시간표만 잠겨 있다는 것, 새 `photos/` 행, 라인업 표에서 `stage`를 선택으로 바꾸고 `photo` 행을 더한 것, 사진을 넣는 법(정사각형 256×256쯤의 JPG, 64KB 이하, 소문자 이름, 바로 세운 뒤 위치 정보 없이 저장, 사진을 뺄 때 파일도 함께 지우기), 사진도 한 번 push하면 git 기록에 남으니 본인이 공개해도 된다고 한 사진만 넣는다는 규칙, 그리고 발표 자료의 다른 이미지와 글은 여전히 평문으로 넣지 않는다는 것.

## Impact Map

| Entry point | State touched | Relation to this change | Action | Decisions |
|---|---|---|---|---|
| `node tools/build.mjs` (`main()` → `build()`) | `program.json`, 새 `photos/`를 읽고 `dist/`를 새로 씀 | 사진을 읽고 검사하며, 잘못되면 실패한다 | `loadPhotos()` | D2, D3, D4 |
| `.github/workflows/pages.yml` | `main`에 push하면 테스트, 빌드, 배포 | Linux라 파일 이름의 대소문자를 구별한다 | 정확한 이름 비교 | D3, D6 |
| 브라우저의 `/lineup/` (`renderLineup()`) | `lineup`을 읽음 | 잠금 창이 카드 11장으로 바뀐다 | 사진 자리, 스테이지 생략 | D4, D5 |
| 브라우저의 `/` (`mainLineupWindow()`) | `lineup.length`를 읽음 | `[11 ACTS]`, `ACCESS GRANTED`, 링크가 된다 | 코드는 그대로 | D1 |
| 브라우저의 `/timetable/` (`renderTimetable()`) | `timetable`을 읽음 | 잠긴 채다. 시간표의 `stage`는 계속 필수라 스테이지 없는 세션은 생기지 않는다 | — | D2 |
| `content/program.json`을 손으로 고치는 사람 | `lineup`을 씀 | `stage`를 뺄 수 있고 `photo`를 쓸 수 있다. 라인업이 공개되어 시간표에 `name`을 쓸 수 있게 된다 | README | D7 |
| `tests/validate.test.mjs`, `tests/unlock.test.mjs`, `tests/site.test.mjs` | 픽스처와 실제 데이터를 읽음 | 사진 없는 픽스처 카드에 첫 글자가 더해져 카드 문구 기대값이 바뀐다 | 기대값과 새 검사 | D2, D3, D5, D6 |
| `tools/layout-check.sh`, `tests/layout/harness.html` | `dist/lineup/`을 읽음 | 실제 카드의 가로 스크롤을 재게 된다 | 코드는 그대로 | D5 |
| `/rewind/`, `node tools/encrypt-rewind.mjs` | `content/rewind.bin` | 건드리지 않는다 | — | — |
| `tools/render-og.sh`, 링크 미리보기 | `src/og-image.png`, `<head>` | 라인업을 담지 않는다 | — | — |
| 진행 중인 change `lock-event-site` | 같은 빌드, 세 페이지의 HTML | 사진이 HTML 안에 있어 함께 잠긴다. 그 설계의 페이지 크기(최대 약 28KB)는 라인업에서 약 210KB로 바뀐다 | 이 change의 tasks.md 끝 `## Workflow follow-up`에 적고, `lock-event-site`의 문서는 고치지 않는다 | D4 |

How found: `grep -rn "program\.json\|programPath\|\.lineup\|validateProgram\|loadContent" --include=*.mjs --include=*.sh --include=*.yml --include=*.html .`로 라인업 데이터를 읽는 곳을, `grep -n "stage" src/render.mjs`로 스테이지를 읽는 곳(`lineupCard()`, 시간표 함수들)을, `grep -n "filter\|image-rendering\|opacity\|img" src/styles.css`로 사진 색에 닿는 규칙을 찾았다.

## Reuse Map

| Existing code | How it is reused |
|---|---|
| `src/render.mjs` `lineupCard()`, `escapeHtml()`, `stageLabel()` | 카드에 사진 자리를 더하고 나머지는 그대로 쓴다 |
| `src/validate.mjs` `checkItem()`, `LINEUP_KEYS` | 선택 키 처리와 스테이지 검사가 이미 있다. `photo` 검사만 더한다 |
| `tools/build.mjs` `ProgramError`, `loadDeck()`의 방식 | 여러 문제를 한 번에 보고하고 `dist/`를 지우기 전에 멈춘다 |
| `src/styles.css` `.card`, `.lineup-grid`, 색·글꼴 토큰 | 사진 자리의 테두리, 배경, 글꼴 |
| `tests/helpers.mjs` `buildInto()`, `innerOf()`, `pageText()`; `tests/unlock.test.mjs` `cards()` | 새 테스트의 빌드와 카드 읽기 |

## Prior Art

| Source | Practice | Pitfall | Handled by |
|---|---|---|---|
| https://exiftool.org/geotag.html | Reject location in XMP as well as Exif | GPS stored in XMP passes an Exif-only check | D3 |
| https://www.w3.org/TR/png-3/ | Check metadata per image format | PNG keeps Exif in its own eXIf chunk, which a JPEG check misses | D2 |
| https://drafts.csswg.org/filter-effects-1/ | Keep photos outside filtered containers | An ancestor's `filter` tints the photo; the child cannot undo it | N/A: `src/styles.css`에 `filter`가 없고 이 change도 더하지 않는다(D5) |
| https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering | Set `image-rendering: auto` on photos | Inherited `pixelated` makes scaled photos blocky | N/A: `src/styles.css`에 `image-rendering`과 전역 `img` 규칙이 없다 |
| https://gohugo.io/content-management/build-options/ | Publish only the files the page references | Copying the whole folder ships unused or locked photos | D4, D6 |
| https://raw.githubusercontent.com/gitleaks/gitleaks/master/README.md | Exempt specific items, not a path | A folder-wide exception hides later leaks | D6 |
| https://git-scm.com/docs/git-config | Match exact file-name case, renaming with `git mv` | Windows build passes, Linux CI finds no file | D3, RF1 |
| https://docs.sixlabors.com/articles/imagesharp/stripmetadata.html | Apply orientation and convert colour before stripping | Photo turns sideways or shifts colour | D3, D7 |

## Risks / Trade-offs

- [이름과 사진이 공개 저장소의 기록에 영구히 남는다. 두 장에는 멀리서 찍힌 사람이 있다] → 사용자가 알고 골랐다. push는 사용자가 따로 요청할 때만 한다.
- [라인업 페이지가 약 210KB로 커진다] → 휴대폰에서도 사진 한 장 분량이다. 64KB 제한이 더 커지는 것을 막는다.
- [4열에서 카드 폭이 약 240px라 고밀도 화면에서는 256px 사진이 조금 흐리다] → 받아들인다. 원본이 그 크기다.
- [원본 사진이 원래 색이라 녹색 페이지에서 튄다] → 사용자가 골랐다.

## Migration Plan

1. 구현하고 테스트한 뒤, 실제 빌드를 브라우저에서 확인해 사용자에게 보여 준다.
2. 사용자가 요청하면 커밋하고 `main`에 push한다. push가 곧 공개다. 배포 뒤 PC와 휴대폰에서 `/`와 `/lineup/`을 확인한다.
3. 되돌리려면 `lineup`을 빈 배열로 바꾸고 `content/photos/`의 파일을 모두 지워 push한다. 폴더가 사라져도 테스트와 빌드가 통과한다(RF5). 페이지는 다시 잠기지만 git 기록에는 남는다.

## Review Focus

- RF1: 데이터는 `kane.jpg`인데 파일은 `KANE.JPG`로 저장됨 → Windows에서도 빌드가 `file not found`로 실패한다
- RF2: 이름의 첫 문자가 `<`나 `&`처럼 HTML 기호이고 사진이 없음 → 첫 글자가 이스케이프되어 보이고 마크업이 깨지지 않는다
- RF3: 사진이 잘못되어 빌드가 실패함 → 이전 `dist/`가 그대로 남는다
- RF4: 여러 사진이 한꺼번에 잘못됨 → 실패 메시지가 문제 항목을 모두 한 줄씩 알려 준다
- RF5: 라인업을 내리려고 `lineup`을 비우고 사진을 모두 지워 `photos/` 폴더 자체가 없음 → 빌드와 테스트가 통과하고 라인업이 다시 잠긴다
