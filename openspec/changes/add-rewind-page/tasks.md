# Tasks

## Global Constraints

- Node 22(배포 워크플로 기준)에서 돌아가는 ES 모듈(`.mjs`)로 쓴다. npm 패키지와 `package.json`을 더하지 않고 `node:` 내장 모듈과 WebCrypto(`crypto.subtle`)만 쓴다.
- 테스트는 `node:test`와 `node:assert/strict`로 쓰고 `node --test tests/*.test.mjs`로 돌린다. 구현보다 실패하는 테스트를 먼저 쓴다.
- 발표 자료의 문장·멤버 이름·이미지와 실제 비밀번호를 코드, 테스트, 문서, 커밋 메시지, 명령 출력에 쓰지 않는다. 테스트는 지어낸 HTML과 지어낸 비밀번호만 쓴다.
- 원본 HTML을 저장소 폴더 안에 복사하지 않는다. 실제 비밀번호는 사용자만 자기 터미널에서 넣는다.
- 색은 `src/styles.css`의 기존 토큰만 쓰고, 표시 문구는 영어로 쓴다(design D5, D8의 문구 그대로).
- 메인·라인업·타임테이블 페이지의 HTML 출력은 바뀌지 않는다. 공용 CSS와 세 페이지에 `rewind`라는 문자열이 들어가지 않는다.
- `content/rewind.bin`이 생기기 전에는 `main`에 push하지 않는다.

## 1. 평문 유출 방지

- [x] 1.1 `.gitignore`에 `*[Rr][Ee][Ww][Ii][Nn][Dd]*.html`을, 새 `.gitattributes`에 `content/rewind.bin binary`를 더한다. 확인: `git check-ignore ILPAK_Rewind_2026.html content/ilpak_rewind.html`이 두 경로를 모두 출력하고, `git check-attr binary content/rewind.bin`이 `set`을 출력한다 (implements: D10)
- [x] 1.2 새 `tests/rewind.test.mjs`에 저장소 경로를 받아 추적 중이거나 무시되지 않은 `.html`·`.htm` 경로를 돌려주는 `htmlFilesIn(repo)`(`git ls-files -z --cached --others --exclude-standard`)와 두 테스트를 쓴다. (a) 이 저장소의 결과가 D10의 네 파일과 정확히 같다. (b) 임시 git 저장소에 `deck.html`과 `송년회.html`을 두면 둘 다 결과에 나온다 (implements: D10, D11; pins: RF3)

## 2. 암호화와 복호화

- [x] 2.1 `src/rewind.mjs`에 `MIN_PASSWORD_LENGTH`, `HEADER_LENGTH`, `normalisePassword(text)`, `passwordProblem(password)`, `isDeckFile(bytes)`, `encryptDeck(plain, password)`, `decryptDeck(file, password)`를 D2의 형식과 D3의 규칙대로 만든다. `tests/rewind.test.mjs`에서 확인: 왕복하면 바이트가 같다, 같은 입력도 솔트와 IV가 달라 결과가 다르다, 앞 8바이트가 `ILPAKRW1`이다, 결과에 원문 문자열이 없다, 틀린 비밀번호와 헤더·본문을 한 바이트 바꾼 파일은 거부된다, 앞뒤에 공백·줄바꿈이 붙은 비밀번호로도 열린다, 15자와 한글이 든 비밀번호에는 `passwordProblem`이 까닭을 돌려준다 (implements: D2, D3, D4; pins: RF1)
- [x] 2.2 `tools/encrypt-rewind.mjs`를 D9대로 만든다: `node tools/encrypt-rewind.mjs <deck.html> [--out <경로>]`, 터미널에서는 글자를 숨긴 두 번 입력, 아니면 표준 입력 첫 줄. 두 번 입력한 값의 비교는 터미널 없이 검사할 수 있는 함수로 내보낸다. 테스트는 `spawnSync`로 임시 폴더에서 실행한다: 성공하면 `decryptDeck`으로 원본이 나온다, 비밀번호가 출력에 없다, 짧은 비밀번호·한글 비밀번호·HTML이 아닌 원본·없는 원본은 종료 코드 1이고 기존 출력 파일의 바이트가 그대로다, 서로 다른 두 비밀번호는 거절된다 (implements: D3, D9; pins: RF4)
- [x] 2.3 `content/README.md`에 D12의 내용을 더한다: `rewind.bin` 행, 만드는 명령, 원본을 저장소에 두지 않는 규칙, 비밀번호 규칙, 비밀번호를 바꿔도 옛 파일은 옛 비밀번호로 열린다는 점, push 전에 테스트를 돌리는 순서. 확인: 적힌 명령을 지어낸 HTML과 `--out <임시 경로>`로 그대로 실행해 파일이 만들어진다 (implements: D12)

## 3. 비밀번호 화면의 동작

- [x] 3.1 `src/rewind.mjs`에 `startGate({ form, input, button, status, fetch, subtle, open })`와 `openDocument(html)`을 D5, D6대로 더하고, 파일 끝에서 `document`가 있을 때만 시작한다. `tests/rewind.test.mjs`에서 가짜 DOM 객체와 `fetch`로 확인: 맞는 비밀번호면 `open`이 원문 문자열로 한 번 불린다, 처리 중에는 `DECRYPTING...`이고 두 번째 submit이 무시된다, 틀리면 `ACCESS DENIED` 뒤 다시 낼 수 있고 파일을 다시 받지 않는다, 빈 입력은 `fetch`를 부르지 않는다 (implements: D4, D5, D6)
- [x] 3.2 같은 테스트 파일에 실패 경로를 더한다: `fetch` 거부, 404 응답, 본문 읽기 실패, SHA-256이 다른 파일은 모두 `LOAD FAILED // CHECK CONNECTION OR RELOAD`이고 다음 제출에서 다시 받는다. `subtle`이 없으면 시작할 때 `UNSUPPORTED BROWSER`가 보이고 버튼이 비활성이다 (implements: D5; pins: RF2, RF5)

## 4. 페이지와 빌드

- [x] 4.1 `src/render.mjs`에 `renderRewind(ctx)`를, `src/styles.css`의 `prefers-reduced-motion` 블록 앞에 `gate-` 클래스를 D8대로 더한다. `tools/build.mjs`의 `build()`에 `rewindPath`를 더해 D7의 순서로 읽고 검증한 뒤 `rewind/index.html`과 `rewind/deck-<해시>.bin`을 쓰고, 스크립트에 `</script`가 있으면 실패하게 한다. `tests/helpers.mjs`의 `buildInto`는 지어낸 자료를 암호화한 임시 파일을 `rewindPath`로 넘기고 `pages.rewind`를 돌려준다. 확인: 기존 테스트 99개가 모두 통과한다 (implements: D4, D7, D8, D11)
- [x] 4.2 `tests/rewind.test.mjs`에 빌드 결과 검사를 더한다: `noindex, nofollow`, 제목과 `og:title`·`og:url`, D8의 문구만 보이고 한글이 없음, `<noscript>` 안내, 입력란에 `name`이 없음, `data-deck`이 가리키는 파일이 있고 그 SHA-256이 `data-sha256`과 파일 이름에 맞음, 세 페이지와 `assets/styles.css`에 `rewind`가 없음(대소문자 무시), `dist/` 어느 파일에도 지어낸 원문이 없음, 사이트맵과 `robots.txt`가 없음 (implements: D7, D8, D11)
- [x] 4.3 `tests/rewind.test.mjs`에 빌드 실패 검사를 더한다: 암호화 파일이 없을 때와 평문 HTML을 넣었을 때 D7의 메시지를 담은 `ProgramError`가 나고 기존 출력 폴더가 그대로다. `content/rewind.bin`이 있으면 `isDeckFile`을 통과하고, 없으면 이 검사를 건너뛴다 (implements: D7, D11)
- [x] 4.4 기존 세 페이지가 그대로인지 확인한다: 이 change 전 커밋의 빌드 결과와 비교해 `index.html`, `lineup/index.html`, `timetable/index.html`의 바이트가 같다. 비교용 빌드는 저장소 밖 임시 폴더에 만든다 (implements: D8)
- [x] 4.5 `tests/layout/harness.html`의 `PAGES`에 `/dist/rewind/index.html`을 더하고 `tools/layout-check.sh`의 설명을 맞춘다. 확인: 지어낸 자료로 빌드한 `dist/`에서 `CHROME`에 로컬 Chrome 경로를 넣어 실행하면 네 페이지가 360~1280px에서 `PASS`다. 1440px에서도 `/rewind/`에 가로 스크롤이 없는지 본다 (implements: D11)

## 5. 실제 파일로 통합 확인

- [x] 5.1 사용자가 자기 터미널에서 `node tools/encrypt-rewind.mjs <원본 경로>`를 실행해 `content/rewind.bin`을 만든다. 확인: `node --test tests/*.test.mjs`가 모두 통과하고 `node tools/build.mjs`가 `built 4 pages`를 출력한다 (implements: D1, D9)
- [x] 5.2 `dist/`를 로컬 HTTP 서버로 열어 Chrome에서 사용자와 함께 확인한다: 틀린 비밀번호는 `ACCESS DENIED`, 맞는 비밀번호는 첫 장이 열리고 주소가 `/rewind/`로 시작함, `/rewind/#5`는 5번 장, 화살표 키와 클릭으로 넘어감, 새로 고치면 다시 비밀번호를 물음, 네트워크를 끊고 내면 `LOAD FAILED // CHECK CONNECTION OR RELOAD` (implements: D1, D5, D6)

## Workflow follow-up

- 커밋하고 `main`에 push해 배포한다(사용자가 요청할 때).
- 배포 뒤 행사 전에 사용자가 iPhone 카카오톡 인앱 브라우저에서 `https://ilpak-relive.github.io/rewind/`를 열어 확인한다.
- 동창들에게 주소와 비밀번호를 알려 준다.
- change를 아카이브한다.
