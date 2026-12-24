# Tasks

## Global Constraints

- Node 22(배포 워크플로 기준)에서 돌아가는 ES 모듈(`.mjs`)로 쓴다. npm 패키지와 `package.json`을 더하지 않고 `node:` 내장 모듈과 WebCrypto(`crypto.subtle`)만 쓴다. `src/site-lock.mjs`는 아무것도 import하지 않는다.
- 테스트는 `node:test`와 `node:assert/strict`로 쓰고 `node --test tests/*.test.mjs`로 돌린다. 구현보다 실패하는 테스트를 먼저 쓴다.
- 실제 비밀번호를 묻거나 받지 않는다. 코드, 테스트, 문서, 커밋 메시지, 명령 출력에는 지어낸 비밀번호만 쓴다. secret 등록은 사용자가 자기 터미널에서 한다.
- 연 뒤의 메인·라인업·타임테이블 HTML과 `/rewind/`의 HTML은 이 change 전과 바이트까지 같다. 공용 CSS와 세 페이지에 `rewind`라는 문자열이 들어가지 않는다.
- 평문 페이지를 만드는 빌드 옵션이나 명령을 더하지 않는다. 연 사본은 테스트 폴더와 `dist-layout/`에만 생긴다.
- 색은 `src/styles.css`의 기존 토큰만 쓰고, 표시 문구는 영어로 design D4, D5의 문구 그대로 쓴다.
- 사용자가 저장소 secret `SITE_PASSWORD`를 등록하기 전에는 `main`에 push하지 않는다.

## 1. 암호 함수와 화면의 동작

- [x] 1.1 새 `src/site-lock.mjs`에 `STORAGE_KEY`, `sitePasswordProblem(password)`, `deriveSiteKey(password)`, `encryptPage(html, key)`, `decryptPage(payload, key)`를 D2, D3대로 만든다. 새 `tests/site-lock.test.mjs`에서 확인: 왕복하면 한글이 든 HTML도 그대로다, 같은 비밀번호는 언제나 같은 열쇠이고 앞뒤 공백과 줄바꿈은 상관없다, 같은 입력도 IV가 달라 결과가 다르다, 틀린 열쇠와 한 바이트 바꾼 암호문은 거부된다, `node:crypto`의 `pbkdf2Sync`와 `createDecipheriv`로 따로 풀어도 같다, 없음·빈 값·한글·5자에는 D2의 문구를, 6자에는 `null`을 돌려준다 (implements: D2, D3; pins: RF2)
- [x] 1.2 같은 파일에 `startSiteLock({ gate, form, input, button, status, subtle, storage, open })`과, `document`가 있을 때만 이를 부르는 끝부분을 D4, D5대로 만든다. 가짜 요소로 확인: 저장된 열쇠가 맞으면 `gate`를 보이지 않고 연다, 열쇠가 없음·옛 비밀번호의 열쇠·base64가 아닌 값이면 빈 상태 줄로 `gate`가 보인다, 맞는 비밀번호는 열쇠만 저장하고(비밀번호 글자는 저장소에 없음) 한 번 연다, 틀리면 `ACCESS DENIED` 뒤 다시 낼 수 있다, 처리 중에는 `DECRYPTING...`이고 두 번째 submit을 무시한다, 공백뿐이면 초점만 준다, `storage`가 읽기나 쓰기에서 예외를 던져도 열린다, `subtle`이 없으면 `UNSUPPORTED BROWSER`다 (implements: D4, D5; pins: RF3, RF5)

## 2. 잠긴 페이지 빌드

- [x] 2.1 바꾸기 전에 `node tools/build.mjs --out <저장소 밖 임시 폴더>`로 지금의 네 페이지를 만들어 2.4의 기준으로 남긴다. 확인: 임시 폴더에 네 `index.html`이 있다 (implements: none)
- [x] 2.2 `src/render.mjs`에 `PAGE_TITLES`, 입력란 마크업 함수, `renderSiteLock(ctx, { title, payload })`를 D4대로 더하고 `src/styles.css`에 `.gate[hidden] { display: none; }`을 더한다. `tests/site-lock.test.mjs`에서 확인: 보이는 문구가 `LOGIN.EXE`, `×`, `[???]`, `ENTER PASSWORD`, `OPEN`, `JAVASCRIPT IS REQUIRED`뿐이다, `<main>`에 `hidden`이 있다, `<noscript>`가 `<main>` 밖에 있고 입력란이 없다, 입력란에 `name`이 없고 `<label>`과 이어져 있다, 상태 줄이 비어 있다 (implements: D4)
- [x] 2.3 `tools/build.mjs`의 `build()`에 `sitePassword`(기본값 `process.env.SITE_PASSWORD`)를 더해 세 페이지를 D1~D4대로 잠그고, `assertInlineScript(source, name)`이 파일 이름을 받게 한다. 같은 작업에서 `tests/helpers.mjs`의 `buildInto(build, { eventPath, programPath, dir })`가 D6의 `pages`, `locked`, `outDir`, `openDir`을 돌려주게 한다. 확인: 지금 있는 `site`, `unlock`, `validate`, `rewind` 테스트가 통과한다. 새 테스트로 비밀번호가 `undefined`·빈 문자열·5자·한글이면 `ProgramError`가 D2의 문구만 담고 이전 출력 폴더가 그대로이며, CLI도 환경 변수 없이 종료 코드 1로 끝남을 보인다 (implements: D1, D2, D6; pins: RF1)
- [x] 2.4 `dist/`를 훑는 검사를 D6대로 고친다: 색, 초대 URL, Space Mono, `rewind` 글자 검사가 `outDir`과 `openDir`을 모두 보고, 제목·Open Graph·robots·파비콘 검사를 `locked`에도 적용한다. `tests/site-lock.test.mjs`에 평문 검사를 더한다: 잠긴 픽스처와 `program-full.json`으로 만든 `outDir`의 모든 파일에 D6의 문구, 이름, 제목, `TIME_RANGE`가 없고 지어낸 비밀번호도 없다. 확인: 전체 테스트가 통과하고, 색 검사와 평문 검사는 일부러 어긴 값을 잠깐 넣으면 실패한다. 연 세 페이지와 `/rewind/`의 HTML이 2.1의 기준과 바이트까지 같다(`/rewind/`는 같은 `content/rewind.bin`으로 비교) (implements: D4, D6; pins: RF4)

## 3. 레이아웃 검사

- [x] 3.1 새 `tests/layout/prepare.mjs`, `tools/layout-check.sh`, `tests/layout/harness.html`, `.gitignore`(`dist-layout/`)를 D7대로 고친다. 확인: `SITE_PASSWORD` 없이 `sh tools/layout-check.sh`가 다섯 페이지를 360~1280px에서 재고 `PASS`로 끝난다(이 컴퓨터에서는 `CHROME`에 Windows Chrome 경로를 주고, `python3`가 Python 3.12를 가리키게 저장소 밖에서 맞춘다). 한 번 실행한 뒤 `git status`에 `dist-layout/`이 없고 전체 테스트가 통과한다 (implements: D7)

## 4. 배포 설정과 문서

- [x] 4.1 `.github/workflows/pages.yml`의 Build 단계에만 `env: SITE_PASSWORD: ${{ secrets.SITE_PASSWORD }}`를 더한다. 확인: `tests/site-lock.test.mjs`가 워크플로에서 이 줄이 Build 단계에 한 번만 있음을 검사한다 (implements: D1, D6)
- [x] 4.2 `content/README.md`에 D8의 "사이트 비밀번호" 절을 더하고 "잠금을 푸는 순서"와 "`rewind.bin` 만들기"의 빌드 안내에 환경 변수를 적는다. 확인: 적힌 로컬 빌드 명령을 지어낸 비밀번호로 PowerShell과 sh에서 그대로 실행하면 `built 4 pages`가 나온다 (implements: D8)

## 5. 통합 확인

- [x] 5.1 지어낸 비밀번호로 만든 `dist/`를 로컬 HTTP 서버로 열어 headless Chrome에서 확인한다: 첫 방문에 세 주소 모두 비밀번호 화면, 틀린 비밀번호, 맞는 비밀번호 뒤 CRT 부팅, 내비게이션 이동·뒤로 가기·새로 고침에서 입력란 없이 열림, 다른 비밀번호로 다시 빌드하면 다시 물음, JavaScript를 끄면 안내가 보임, `/rewind/`가 전과 같이 비밀번호를 물음. 예외가 없어야 한다 (implements: D4, D5)
- [x] 5.2 사용자가 자기 터미널에서 `gh secret set SITE_PASSWORD`로 저장소 secret을 등록한다. 확인: `gh secret list`에 `SITE_PASSWORD`가 나온다 (implements: D8)

## Workflow follow-up

- secret 등록 뒤 사용자가 요청하면 `main`에 push하고, 배포된 사이트를 PC와 휴대폰(iPhone Safari, 카카오톡 인앱 브라우저)에서 확인한다.
- `add-rewind-page`와 `theme-rewind-deck`이 아직 아카이브되지 않았다. 이 change의 delta는 두 change가 고치는 요구사항과 겹치지 않는다.
- 아카이브한 뒤 `event-info-page` 메인 spec의 Purpose에 있는 "공개 안내 사이트"를 비밀번호로 여는 안내 사이트로 고친다.
