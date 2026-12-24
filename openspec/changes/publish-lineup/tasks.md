# Tasks

## Global Constraints

- Node 22(배포 워크플로 기준)에서 돌아가는 ES 모듈(`.mjs`)로 쓴다. npm 패키지와 `package.json`을 더하지 않고 `node:` 내장 모듈만 쓴다.
- 테스트는 `node:test`와 `node:assert/strict`로 쓰고 `node --test tests/*.test.mjs`로 돌린다. 구현보다 실패하는 테스트를 먼저 쓴다.
- 원본 발표 자료 HTML을 저장소 폴더 안에 복사하지 않는다. 사진 10장 말고는 발표 자료의 글이나 이미지를 저장소에 넣지 않는다.
- 참가자의 한글 닉네임을 커밋하는 파일(데이터, 코드, 테스트, 이 change의 문서)과 커밋 메시지에 쓰지 않는다.
- 스테이지와 시간표를 지어내지 않는다. `timetable`은 빈 배열로 둔다.
- 색은 `src/styles.css`의 기존 토큰만 쓰고, 표시 문구는 영어로 쓴다. 제목 글꼴을 쓰는 글자의 크기는 8px의 배수다.
- 사용자가 요청하기 전에는 커밋하거나 push하지 않는다. push가 곧 이름과 사진의 영구 공개다.

## 1. 데이터 형식과 검증

- [x] 1.1 `src/validate.mjs`의 `LINEUP_KEYS`에서 `stage`를 선택으로 바꾸고 `photo`를 더한 뒤 D2의 파일 이름 검사를 넣는다. `tests/validate.test.mjs`에서 확인: 스테이지 없는 라인업 항목은 통과한다, 스테이지 없는 시간표 항목은 여전히 `is required`다, 라인업의 빈 문자열 스테이지는 실패한다, `kane.jpg`는 통과하고 `Kane.JPG`·`a.png`·`../a.jpg`·`a b.jpg`는 D2의 문구로, 숫자는 `must be a string`으로 실패한다 (implements: D2)

## 2. 사진 읽기

- [x] 2.1 `tools/build.mjs`에 `photoFiles(dir): Promise<string[]>`(내보냄)와 `loadPhotos(lineup, dir)`를 D3대로 만들고 `build()`가 `loadContent()` 뒤, `loadDeck()` 앞에서 부르게 한다. `tests/validate.test.mjs`의 `build()` 묶음에 임시 폴더로 확인을 더한다: D3 표의 다섯 문구, `KANE.JPG`로 저장된 파일을 `kane.jpg`로 가리키면 `file not found`, Exif와 XMP를 각각 거절, 65,536바이트는 통과하고 65,537바이트는 실패, 여러 사진이 잘못되면 항목마다 한 줄씩, 실패하면 미리 만들어 둔 `outDir`의 파일이 그대로 남음, `photoFiles()`는 없는 폴더에 빈 배열 (implements: D3; pins: RF1, RF3, RF4)

## 3. 카드

- [x] 3.1 `src/render.mjs`의 `lineupCard()`를 D4, D5대로 고친다. `tests/unlock.test.mjs`에서 확인: 임시 폴더의 사진이 있는 출연자의 카드에 그 바이트의 `data:image/jpeg;base64` `<img>`가 `alt=""`로 있다, 사진이 없으면 `aria-hidden="true"`인 첫 글자가 있다, 스테이지가 없으면 `card-stage`가 없다, `program-escape.json`의 첫 글자 `<`가 `&lt;`로 나온다, 배포본에 `.jpg` 파일이 없다, 라인업이 비면 `data:image`가 어느 파일에도 없다. 지금 있는 카드 문구 기대값에 첫 글자를 더한다 (implements: D4, D5; pins: RF2)
- [x] 3.2 `src/styles.css`에 `.card-photo`와 `.card-initial`을 D5대로 더하고, `visual/ILPAK_Visual_Guide.md` 5절의 금지 줄에 `(예외: 라인업의 출연자 프로필 사진)`을 덧붙인다. 확인: `tests/site.test.mjs`의 색과 제목 글꼴 검사가 통과하고, 새 검사가 `styles.css`에 `filter`와 `image-rendering` 선언이 없음을 본다 (implements: D5)

## 4. 참가자 데이터와 문서

- [x] 4.1 `.gitattributes`에 `content/photos/*.jpg binary`를 더하고, 발표 자료 원본에서 꺼낸 사진 10장을 D6대로 `content/photos/`에 넣는다. 확인: 열 파일의 SHA-256 앞 12자리가 D1의 표와 같고, `git check-attr binary content/photos/kane.jpg`가 `set`을 출력한다 (implements: D1, D6)
- [x] 4.2 `content/program.json`의 `lineup`에 D1의 11명을 순서대로 넣고, `tests/site.test.mjs`의 실제 데이터 검사를 D6대로 넓힌다. 라인업과 사진을 비교하는 부분은 `program`과 폴더를 받는 함수로 빼서, 실제 데이터와 "빈 라인업에 폴더 없음"인 임시 폴더에 모두 돌린다. 확인: 새 검사가 통과하고, `content/photos/`에 안 쓰는 `.jpg`를 잠시 두면 실패한다. `node tools/build.mjs`로 만든 메인 페이지에 `[11 ACTS]`가 있다 (implements: D1, D6; pins: RF5)
- [x] 4.3 `content/README.md`를 D7대로 고친다. 확인: 표의 `stage`와 `photo` 규칙이 `src/validate.mjs`와 같고, README의 예시 JSON이 `validateProgram()`을 통과한다 (implements: D7)

## 5. 통합 확인

- [x] 5.1 `node --test tests/*.test.mjs`가 모두 통과한다. `node tools/build.mjs` 뒤 `sh tools/layout-check.sh`가 `PASS`로 끝난다(이 컴퓨터에서는 `CHROME`에 Windows Chrome 경로를 주고, `python3`가 Python 3.12를 가리키는 래퍼를 저장소 밖에 만들어 PATH 앞에 둔다) (implements: none)
- [x] 5.2 headless Chrome으로 `/lineup/`과 `/`를 360px과 1280px에서 캡처해 눈으로 확인한다: 카드 11장이 D1의 순서로 나온다, 사진 10장이 원래 색이고 깨지지 않는다, WAF 자리에 `W`가 있고 크기가 다른 사진과 같다, 스테이지 표시가 카드에 없다, 메인 창이 `[11 ACTS]`다. 캡처를 사용자에게 보여 준다 (implements: none)
- [x] 5.3 커밋할 파일에서 한글 닉네임을 찾아 하나도 없음을 확인한다. 찾을 목록은 저장소 밖의 발표 자료 원본에서 얻는다 (implements: D1)

## Workflow follow-up

- 사용자가 요청하면 커밋하고 `main`에 push한 뒤, 배포된 `/`와 `/lineup/`을 PC와 휴대폰에서 확인한다.
- `lock-event-site`를 구현할 때: 라인업 페이지의 HTML이 약 28KB가 아니라 약 250KB다. 사진은 HTML 안에 있어 함께 암호화되지만, 저장소의 `content/program.json`과 `content/photos/`에는 평문으로 남는다.
- 스테이지가 정해지면 `content/program.json`의 각 항목에 `stage`를 더한다.
