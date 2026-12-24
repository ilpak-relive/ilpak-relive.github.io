# Design

## Context

배경과 범위는 proposal.md에 있다. 설계를 좌우하는 현재 상태는 다음과 같다.

- 사이트는 `tools/build.mjs`의 `build()`가 `content/*.json`과 `src/`를 읽어 `dist/`에 쓰는 정적 사이트다. 페이지 목록은 `PAGES`, 복사할 파일은 `ASSETS` 상수다. `build()`는 내용을 모두 검증한 뒤에야 `dist/`를 지우고 새로 쓴다. 배포 워크플로(`.github/workflows/pages.yml`)는 `main`에 push되면 테스트, 빌드, 배포를 한다.
- 저장소는 공개다. npm 패키지와 `package.json`이 없고, 배포 워크플로는 Node 22를 쓴다.
- 기존 세 페이지에는 `<script>`가 없고, 테스트(`tests/site.test.mjs`)가 이를 지킨다. `/rewind/`는 이 규칙의 대상이 아니다.
- `tests/site.test.mjs`의 `css: every color ...` 테스트는 `dist/` 안의 모든 `.html`·`.css`를 검사하므로 `/rewind/`의 HTML(안에 든 스크립트 포함)도 허용 팔레트를 지켜야 한다.
- 원본은 HTML 파일 하나(4,636,784바이트, UTF-8)다. 이미지는 `data:` URL로 들어 있고, 외부 요청은 Google Fonts뿐이다. 스크립트는 즉시 실행 함수 하나이며 `location.hash`로 장 번호를, `location.search`로 리뷰 모드(`?review`)를 읽고, `history.replaceState`로 주소의 `#<장>`을 바꾼다.
- 실험: 원본을 D2의 방식으로 암호화하고 D6의 방식으로 여는 시제품을 저장소 밖에서 만들어 Windows Chrome(headless)으로 열었다. `/rewind/#5`에서 비밀번호를 넣고 Enter를 누르자 약 0.4초 뒤 5번 장이 열렸고, 비밀번호 화면의 Enter가 발표 자료를 넘기지 않았다. 화살표 키와 클릭으로 넘어갔고, 새로 고치면 비밀번호 화면으로 돌아왔으며, JavaScript 예외는 없었다.

## Goals / Non-Goals

**Goals:**

- 공개 저장소와 공개 배포본만 가진 사람은 비밀번호 없이 내용을 읽을 수 없다.
- 원본을 고치지 않고 원본과 똑같이 동작하게 연다.
- 비밀번호가 명령줄, 셸 기록, 저장소, 대화 기록에 남지 않게 암호화할 수 있다.
- 기존 세 페이지의 출력은 바이트 단위로 그대로다(공용 CSS에 규칙이 더해지는 것만 예외).

**Non-Goals:**

- 비밀번호를 아는 사람이 내용을 저장하거나 퍼뜨리는 것을 막는 일
- 사람마다 다른 비밀번호, 접속 기록, 이미 알려 준 비밀번호의 회수
- 원본 발표 자료의 휴대폰 화면 최적화와 원본에 든 리뷰 모드의 제거
- `/rewind/`라는 주소 자체를 비밀로 하는 일. 공개 저장소의 빌드 코드에 주소가 보인다. 내용을 지키는 것은 비밀번호다.

## Decisions

### D1: 암호화한 파일을 저장소에 두고 브라우저에서 푼다

원본을 로컬에서 암호화해 `content/rewind.bin`으로 커밋하고, 방문자의 브라우저가 비밀번호로 푼다. 사용자가 "짧은 주소 + 비밀번호"를 골랐다.

버린 대안:
- 평문을 숨은 주소에 올리기: 공개 저장소와 git 기록에서 그대로 읽힌다.
- GitHub Actions secret으로 빌드 때 풀어 평문 배포: 주소만 알면 비밀번호 없이 열리고, 공개 저장소의 Pages 아티팩트로도 내려받을 수 있다.
- StatiCrypt 같은 도구: 이 저장소의 첫 npm 의존성이 되고, 비밀번호 화면을 사이트 모양과 문구에 맞추려면 어차피 템플릿을 새로 써야 한다.

### D2: 암호 방식과 파일 형식

PBKDF2-HMAC-SHA-256 600,000회로 32바이트 열쇠를 만들고 AES-256-GCM으로 암호화한다. Node와 브라우저가 함께 가진 WebCrypto(`crypto.subtle`)만 쓴다. `content/rewind.bin`의 형식은 다음과 같다.

| 위치 | 길이 | 내용 |
|---|---|---|
| 0 | 8 | ASCII `ILPAKRW1`. 끝의 `1`이 형식 버전이고, 반복 횟수 600,000은 버전 1에 고정된 값이다 |
| 8 | 16 | 솔트. 암호화할 때마다 새 난수 |
| 24 | 12 | GCM IV. 암호화할 때마다 새 난수 |
| 36 | 나머지 | 원본 바이트의 암호문과 16바이트 인증 태그 |

앞 36바이트를 GCM의 추가 인증 데이터(AAD)로 넣는다. 인증 태그 덕분에 틀린 비밀번호와 손상된 파일은 화면에 쓰레기를 띄우지 않고 실패한다. 600,000회는 StatiCrypt가 쓰는 횟수와 같다.

버린 대안: gzip으로 먼저 줄이기. 약 25% 작아지지만 `DecompressionStream`이 필요해져 지원 브라우저가 줄고 원본과 바이트가 같은지 확인하기도 번거롭다.

### D3: 비밀번호 규칙

비밀번호는 출력 가능한 ASCII 문자(U+0020~U+007E: 영문자, 숫자, 기호, 단어 사이 공백)만 쓴다. 데스크톱 브라우저는 `<input type="password">`에서 한글 입력기를 끄므로, 한글 비밀번호는 터미널에서는 정해지지만 `/rewind/`에서는 직접 칠 수 없다. 암호화 도구는 다른 문자가 든 비밀번호를 거절하고 그 까닭을 알려 준다. 대소문자는 구별한다.

암호화할 때와 풀 때 모두 같은 함수로 앞뒤 공백을 없앤다(`trim()`). 붙여 넣을 때 딸려 온 공백과 줄바꿈을 막는다.

암호문이 공개되므로 누구나 오프라인에서 비밀번호를 대입해 볼 수 있다. 그래서 암호화 도구는 다듬은 뒤 16자 미만인 비밀번호를 거절하고, 서로 관계없는 영어 단어 네 개 이상을 이어 쓰라고 안내한다. StatiCrypt README도 16자 이상을 권한다. 흔한 비밀번호인지는 검사하지 않는다(Risks). 브라우저 쪽은 길이와 문자를 검사하지 않고 틀린 비밀번호와 똑같이 `ACCESS DENIED`로 답한다.

버린 대안:
- 8~12자 허용: 공개된 암호문에는 짧은 단어 조합이 위험하다.
- 한글을 칠 수 있게 `type="text"` 입력란 쓰기: 화면을 공유하며 여는 자리에서 비밀번호가 그대로 보인다.

### D4: 스크립트는 `src/rewind.mjs` 하나로 두고 페이지에 넣는다

`src/rewind.mjs`가 다음을 내보낸다. DOM이나 Node 전용 모듈을 import하지 않아서 도구, 테스트, 브라우저가 같은 코드를 쓴다.

- `MIN_PASSWORD_LENGTH = 16`, `HEADER_LENGTH = 36`
- `normalisePassword(text): string`: 앞뒤 공백 제거(D3)
- `passwordProblem(password: string): string | null`: 다듬은 비밀번호가 D3의 규칙(ASCII, 16자)을 어기면 그 까닭을, 아니면 `null`을 돌려준다. 도구만 쓴다
- `isDeckFile(bytes: Uint8Array): boolean`: 마법 문자열이 맞고 길이가 `HEADER_LENGTH + 16`보다 큰지
- `encryptDeck(plain: Uint8Array, password: string): Promise<Uint8Array>`
- `decryptDeck(file: Uint8Array, password: string): Promise<Uint8Array>`: 인증에 실패하면 WebCrypto의 `OperationError`가 그대로 나온다
- `startGate({ form, input, button, status, fetch, subtle, open }): void`: 비밀번호 화면의 동작(D5). 앞의 넷은 DOM 요소다. 파일 주소는 `form.dataset.deck`, 기대하는 SHA-256(소문자 16진수 64자리)은 `form.dataset.sha256`에서 읽는다(D7). `fetch`와 `subtle`은 브라우저의 `fetch`(창에 묶은 것)와 `crypto.subtle`이고, `open(html: string)`은 UTF-8로 해석한 문자열을 받아 D6대로 문서를 바꾼다. 해석은 `startGate`가 `new TextDecoder()`로 한다
- `openDocument(html: string): void`: D6의 `document.open/write/close`. 브라우저에서 `open`으로 넘긴다

`encryptDeck`과 `decryptDeck`은 전역 `crypto`를 쓴다(Node 22와 브라우저 모두 있다).

파일 끝에서 `typeof document !== "undefined"`일 때만 `startGate`를 부른다. 빌드는 이 파일을 읽어 `/rewind/index.html`의 `<script type="module">` 안에 그대로 넣는다. 모듈이라서 최상위 선언이 전역에 남지 않고, 같은 창에서 열리는 원본 스크립트와 이름이 부딪치지 않는다. 파일 안에 `</script` 문자열을 쓰지 않으며, 빌드가 이 문자열을 발견하면 실패한다.

버린 대안: 별도 `.mjs` 파일로 배포. 페이지와 스크립트가 서로 다른 버전으로 캐시될 수 있다.

### D5: 비밀번호 화면의 상태와 문구

폼을 낼 때 `rewind.bin`의 배포본(D7)을 받고, 받은 파일로 푼다. 상태 줄은 `role="status"`이며 문구는 다음이 전부다.

| 상태 | 상태 줄 | 조건과 동작 |
|---|---|---|
| 대기 | (빈 줄) | 처음 화면 |
| 처리 중 | `DECRYPTING...` | 버튼을 `disabled`, 입력란을 `readOnly`로 바꾼다. 이 동안 온 submit은 무시한다 |
| 틀림 | `ACCESS DENIED` | 받은 파일의 SHA-256은 맞는데 `decryptDeck`이 실패함. 입력란의 글자를 모두 선택하고 초점을 준다 |
| 받지 못함 | `LOAD FAILED // CHECK CONNECTION OR RELOAD` | `fetch`가 거부됨, `response.ok`가 아님, 본문을 읽다 끊김, 받은 파일의 SHA-256이 `data-sha256`과 다름. 입력한 비밀번호는 그대로 둔다 |
| 지원 안 함 | `UNSUPPORTED BROWSER` | 시작할 때 `subtle`이 없음. 버튼을 `disabled`로 두고 끝낸다 |
| 빈 입력 | (바뀌지 않음) | 다듬은 비밀번호가 비어 있으면 아무것도 하지 않고 입력란에 초점을 준다 |

- 틀림과 받지 못함 뒤에는 버튼과 입력란을 다시 쓸 수 있다.
- 풀기 전에 받은 파일의 SHA-256을 확인하므로, 잘리거나 손상된 파일은 `ACCESS DENIED`가 아니라 받지 못함으로 처리된다. 확인을 통과한 파일만 메모리에 두고 다음 시도에 다시 쓴다. 통과하지 못한 결과는 보관하지 않아 다음 제출에서 다시 받는다.
- 비밀번호는 `localStorage`, `sessionStorage`, 쿠키, 주소에 저장하지 않는다. 그래서 새로 고치면 다시 묻는다. 입력란에 `name`을 주지 않아서, 스크립트가 돌기 전에 폼이 제출되어도 주소에 비밀번호가 붙지 않는다.
- `<noscript>`는 `JAVASCRIPT IS REQUIRED`를 보여 준다.

버린 대안: 페이지를 열 때 미리 받기. 주소만 열어 본 사람에게도 4.6MB를 받게 한다.

### D6: 푼 문서를 `document.write`로 같은 창에 연다

푼 바이트를 UTF-8로 해석해 `document.open()`, `document.write(html)`, `document.close()`를 부른다. 주소가 `/rewind/#5` 그대로라서 원본의 장 번호, 주소 갱신, 전체 화면이 고치지 않고 동작하고, `document.open()`이 비밀번호 화면의 이벤트 리스너를 없앤다. Context의 실험으로 확인했다.

버린 대안:
- `iframe srcdoc`: `location`이 `about:srcdoc`라 `#5`를 읽지 못하고 키보드 초점도 따로 옮겨야 한다.
- `blob:` 주소로 이동: 주소창이 바뀌고 `#5`와 새로 고침이 깨진다.

### D7: 빌드가 페이지와 내용 해시를 붙인 파일을 쓴다

`build()`의 옵션(`eventPath`, `programPath`, `outDir`)에 `rewindPath`(기본값 `"content/rewind.bin"`)를 더한다. 다른 옵션처럼 상대 경로는 저장소 루트를 기준으로 푼다(`resolve(ROOT, rewindPath)`). CLI 옵션은 더하지 않는다. 순서는 다음과 같다.

1. 지금처럼 `loadContent()`로 JSON 두 개를 검증한다. 여기서 오류가 나면 지금과 똑같은 오류만 나온다.
2. `rewindPath`를 읽는다. 없으면 `rewind.bin: file not found at <경로> (create it with node tools/encrypt-rewind.mjs <deck.html>)`, `isDeckFile`이 거짓이면 `rewind.bin: not an encrypted deck file`을 담은 `ProgramError`를 던진다. 평문을 잘못 넣은 경우도 여기서 막힌다. `dist/`를 지우기 전이라 이전 결과가 남는다.
3. `dist/rewind/index.html`과 `dist/rewind/deck-<해시>.bin`을 쓴다. `<해시>`는 파일 SHA-256의 앞 12자리 16진수다. 페이지의 폼은 `data-deck="deck-<해시>.bin"`(상대 경로)과 `data-sha256="<SHA-256 전체>"`를 가진다.

파일 이름에 해시를 붙여서 자료를 바꿔 배포해도 새 페이지가 옛 파일을 캐시에서 읽지 않는다. 옛 페이지가 캐시에 남은 사람은 404를 받아 `LOAD FAILED // CHECK CONNECTION OR RELOAD`를 본다.

`PAGES`에 `rewind/index.html` 항목을 더하므로 CLI 출력은 `built 4 pages`가 된다.

파일이 없을 때 페이지를 빼고 빌드를 계속하는 대안은 버렸다. 실수로 지워도 배포가 성공해 버린다. 실패하면 이전 배포본이 그대로 살아 있다.

### D8: 비밀번호 화면의 마크업

`src/render.mjs`에 `renderRewind(ctx)`를 더한다. `ctx`는 기존 값(`root: "../"`, `pageUrl: siteUrl + "rewind/"`)에 `rewindScript`(D4의 파일 내용), `deckFile`(D7의 이름), `deckSha256`이 더해진다. 기존 `head()`(noindex, 파비콘, 글꼴, 미리보기 태그), `backdrop()`, `osWindow()`를 쓰고, 내비게이션·머리글·푸터가 붙는 `page()`는 쓰지 않는다.

- `<title>`과 `og:title`: `REWIND // ILPAK Re:LIVE 2026`. `head()`가 다른 페이지와 같은 방식으로 `og:url`에 `https://ilpak-relive.github.io/rewind/`를, `og:description`과 `og:image`에 공통 행사 정보를 넣는다. canonical 링크는 지금처럼 없다.
- 창 제목은 `REWIND.EXE`, 본문은 `[???]`(`lock-mark`, `<h1>`), `ENTER PASSWORD`(`<label>`), `<input type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false">`, 버튼 `OPEN`, 상태 줄, `<noscript>`다.
- 스타일은 `src/styles.css`에 `gate-`로 시작하는 클래스로 더하고 기존 토큰만 쓴다. 공용 CSS에 `rewind`라는 문자열을 쓰지 않는다. 입력란 글자는 iOS가 화면을 확대하지 않도록 16px 이상, 입력란과 버튼 높이는 44px 이상이다. 새 규칙은 파일 끝의 `prefers-reduced-motion` 블록보다 앞에 둔다(기존 테스트가 그 블록이 마지막인지 검사한다). 새 애니메이션은 없다.
- `NAV` 상수와 기존 세 페이지의 템플릿은 건드리지 않는다. 사이트맵과 `robots.txt`는 만들지 않는다.

### D9: 암호화 도구 `tools/encrypt-rewind.mjs`

`node tools/encrypt-rewind.mjs <deck.html> [--out <경로>]`로 실행하고 기본 출력은 `content/rewind.bin`이다.

- 비밀번호는 인자로 받지 않는다. 표준 입력이 터미널이면 `Password:`와 `Repeat password:`를 묻고 친 글자를 보여 주지 않으며, 두 번이 다르면 실패한다. 터미널이 아니면 표준 입력의 첫 줄을 비밀번호로 읽는다(테스트와 자동화용).
- `passwordProblem`이 까닭을 돌려주면 그 까닭을 표준 오류에 쓰고 실패한다(D3).
- 원본이 `<!DOCTYPE html`(대소문자 무시, 앞의 BOM과 공백 허용)로 시작하지 않으면 실패한다.
- 암호화한 결과를 메모리에서 다시 풀어 원본과 바이트가 같은지 확인한 다음에만 파일을 쓴다. 어느 단계에서든 실패하면 표준 오류에 한 줄을 쓰고 종료 코드 1로 끝나며, 기존 출력 파일은 그대로 둔다.
- 성공하면 출력 경로와 크기만 알려 준다. 비밀번호와 내용은 출력하지 않는다.

비밀번호는 사용자가 자기 터미널에서 직접 넣는다. 구현하는 에이전트에게 알려 주지 않아도 된다.

### D10: 평문이 커밋되지 않게 막는다

- `.gitignore`에 `*[Rr][Ee][Ww][Ii][Nn][Dd]*.html`을 더한다.
- 이름을 바꾼 사본은 이 규칙을 피하므로 테스트를 하나 더한다. `git ls-files -z --cached --others --exclude-standard`의 출력을 NUL로 나눠 얻은 경로 중 `.html`과 `.htm`(대소문자 무시) 파일이 지금 있는 네 개(`design/stitch/export/ilpak_re_live_2026_mobile/code.html`, `design/stitch/export/ilpak_re_live_2026_split_layout/code.html`, `tests/layout/harness.html`, `tools/og-card.html`)와 정확히 같아야 한다. 커밋 전에 테스트를 돌리면 걸린다. `-z`가 없으면 git이 한글 경로를 따옴표와 8진수로 바꿔 `송년회.html` 같은 이름이 검사를 빠져나간다. 목록을 구하는 함수는 저장소 경로를 인자로 받아, 임시 git 저장소에 한글 이름 파일을 두고 검사할 수 있게 한다.
- `.gitattributes`에 `content/rewind.bin binary`를 써서 줄바꿈 변환과 diff를 막는다. 이 저장소를 쓰는 컴퓨터 중에는 `core.autocrlf=true`인 곳이 있다.
- 이 change의 문서, 테스트, 커밋 메시지에 발표 자료의 문장이나 비밀번호를 쓰지 않는다. 테스트는 지어낸 HTML과 지어낸 비밀번호로 만든 파일을 쓴다.

### D11: 테스트와 확인 방법

- `tests/helpers.mjs`의 `buildInto`가 지어낸 자료를 암호화한 임시 파일을 `rewindPath`로 넘긴다. 그래서 실제 `content/rewind.bin`이 없어도 테스트가 모두 돈다. `pages`에 `rewind`를 더하지만, `tests/site.test.mjs`의 세 페이지 목록(`PAGES`)은 그대로 둔다.
- 새 `tests/rewind.test.mjs`가 암호 함수, 도구, 빌드 결과, `startGate`의 상태를 검사한다. `startGate`는 DOM 요소와 `fetch`, `open`을 인자로 받으므로 간단한 가짜 객체로 검사한다.
- `content/rewind.bin`이 있으면 `isDeckFile`을 통과하는지 검사한다. 없을 때는 빌드 단계가 실패하므로 테스트는 건너뛴다.
- `tests/layout/harness.html`의 `PAGES`에 `/dist/rewind/index.html`을 더해 360~1280px에서 가로 스크롤과 배경을 검사한다.
- 실제 파일과 비밀번호로 여는 확인은 Chrome에서 사용자가 하거나 사용자와 함께 한다. iPhone 카카오톡 인앱 브라우저 확인은 배포 뒤 사용자가 한다.

### D12: 사용법 문서

`content/README.md`에 `rewind.bin` 행과 짧은 절을 더한다: 만드는 명령, 원본을 저장소에 두지 않는다는 규칙, 비밀번호 규칙(영문·숫자·기호로 16자 이상, 한글 불가), 비밀번호를 바꿔도 옛 비밀번호로 git 기록의 옛 파일은 열린다는 점.

## Impact Map

| Entry point | State touched | Relation to this change | Action | Decisions |
|---|---|---|---|---|
| `node tools/build.mjs` (`main()`) | `dist/` 전체를 새로 씀, `content/rewind.bin`을 읽음 | 페이지 하나와 암호화 파일 하나가 늘고, 파일이 없으면 실패한다 | `rewindPath` 읽기와 검증, 페이지와 파일 쓰기 | D7, D8 |
| `.github/workflows/pages.yml` | `dist/`를 배포 | 빌드가 쓴 `rewind/`가 함께 배포된다. `content/rewind.bin` 없이 push하면 Build 단계에서 멈추고 이전 배포본이 남는다 | — | D7 |
| `tests/helpers.mjs` `buildInto()` | 임시 폴더에 `build()` 실행 | 실제 암호화 파일 없이 돌아야 한다 | 지어낸 자료의 임시 파일을 넘김 | D11 |
| `tests/validate.test.mjs`의 `build()`·CLI 호출 | 임시 폴더에 `build()` 실행 | 모두 JSON 오류에서 끝나므로 암호화 파일을 읽기 전에 지금과 같은 오류가 나야 한다 | JSON 검증을 먼저 함 | D7 |
| `tests/site.test.mjs`의 `dist/` 전체 검사(색, 초대 URL, Space Mono) | `dist/`의 모든 파일을 읽음 | `/rewind/`의 HTML과 암호화 파일도 검사 대상이 된다 | 비밀번호 화면이 팔레트를 지킴 | D8, D11 |
| `tools/layout-check.sh`, `tests/layout/harness.html` | `dist/`를 읽음 | 새 페이지도 폭 검사가 필요하다 | `PAGES`에 추가 | D11 |
| `node tools/encrypt-rewind.mjs` (새 도구) | `content/rewind.bin`을 씀 | 이 파일의 유일한 작성자 | 검증 뒤에만 씀 | D2, D3, D9 |
| `git add`, `git commit` | 저장소 파일 | 평문 사본이 공개될 수 있다 | 무시 규칙과 테스트 | D10 |
| `tools/render-og.sh` | `src/og-image.png` | `dist/`나 새 파일을 쓰지 않는다 | — | — |

How found: `grep -rn "build(\|buildInto\|tools/build\|dist" tests tools .github content/README.md`로 `build()`를 부르는 곳과 `dist/`를 읽는 곳을 찾았다. `content/`를 읽는 코드는 `tools/build.mjs`의 `loadContent()`와 테스트뿐이다. 추적 중인 HTML은 `git ls-files '*.html'`로, 무시 규칙은 `.gitignore`와 `.git/info/exclude`로 확인했다.

## Reuse Map

| Existing code | How it is reused |
|---|---|
| `src/render.mjs` `head()`, `backdrop()`, `osWindow()`, `escapeHtml()` | 비밀번호 화면의 `<head>`, 배경, 창 |
| `src/styles.css`의 토큰과 `.window`, `.window-lock`, `.lock-mark`, `.lock-label` | 비밀번호 화면의 모양 |
| `tools/build.mjs` `PAGES`, `ProgramError`, `assertSafeOutDir()` | 페이지 쓰기와 오류 보고 |
| `tests/helpers.mjs` `buildInto()`, `metaContent()`, `pageText()`, `textNodes()` | 새 테스트의 빌드와 검사 |
| `tests/layout/harness.html`의 `PAGES` 반복 | 가로 스크롤과 배경 검사 |

## Prior Art

| Source | Practice | Pitfall | Handled by |
|---|---|---|---|
| https://bugzilla.mozilla.org/show_bug.cgi?id=1489308 | Replace the page with document.write/close | No new realm: gate globals can clash with the deck's | D4, D6 |
| https://raw.githubusercontent.com/robinmoisson/staticrypt/main/README.md | 16+ char password, 600k PBKDF2-SHA256 | Public ciphertext allows fast offline guessing | D2, D3, RF4, Risk |
| https://jakearchibald.com/2016/caching-best-practices/ | Version URLs of interdependent files | Cache mixes old and new files after redeploy | D4, D7 |
| https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe | Keep the deck's real URL | srcdoc location is about:srcdoc, so `#5` is lost | D6 |
| https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch | Check response.ok before decrypting | 404 does not reject; reads as a wrong password | D5, RF2 |
| https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository | Block plaintext before commit | Once pushed, forks and cached views keep it | D10, RF3 |
| https://clig.dev/ | Read password from prompt, stdin or file | Flags leak to shell history and ps | D9 |
| https://raw.githubusercontent.com/AGWA/git-crypt/master/README.md | Assume rotation does not revoke | Old password still opens old commits | D12, Risk |

## Risks / Trade-offs

- [16자를 넘겨도 흔한 문구나 이 모임에서 짐작할 만한 문구면 오프라인 대입으로 뚫릴 수 있다] → 도구와 README가 관계없는 단어 네 개 이상을 권한다. 완전히 막지는 못하며 사용자가 이 방식을 고를 때 안내했다.
- [비밀번호를 바꿔도 git 기록의 옛 암호문은 옛 비밀번호로 열린다] → README에 적는다. 퍼지면 곤란한 내용은 처음부터 넣지 않는다.
- [평문 사본 테스트는 push 전에 테스트를 돌려야 효과가 있다] → `content/README.md`의 순서에 테스트를 넣는다. 무시 규칙이 흔한 경우를 먼저 막는다.
- [배포본과 저장소가 약 4.6MB 커지고, 자료를 고칠 때마다 git 기록이 그만큼 는다] → 받아들인다. GitHub Pages 한도(1GB)보다 훨씬 작다.
- [iOS Safari와 카카오톡 인앱 브라우저에서는 `document.write` 방식을 미리 확인하지 못했다] → 표준 API만 쓰고, 배포 뒤 행사 전에 사용자가 휴대폰에서 확인한다.
- [원본은 1920×1080 화면을 통째로 줄여 보여 주므로 휴대폰 세로 화면에서는 글자가 작다] → 원본의 동작이며 바꾸지 않는다.

## Migration Plan

1. 코드와 테스트를 구현한다. 이때는 `content/rewind.bin`이 없어 `node tools/build.mjs`가 D7의 메시지로 실패하는 것이 정상이며, 이 상태로 `main`에 push하지 않는다.
2. 사용자가 자기 터미널에서 `node tools/encrypt-rewind.mjs <원본 경로>`를 실행한다.
3. 테스트와 빌드를 돌리고 `dist/`를 로컬 HTTP 서버로 열어 실제 비밀번호로 확인한 뒤 커밋하고 push한다.
4. 되돌리려면 이 change의 커밋을 revert해 push한다. 암호문은 git 기록에 남는다.

## Review Focus

- RF1: 비밀번호를 붙여 넣을 때 앞뒤에 공백이나 줄바꿈이 붙음 → 맞는 비밀번호로 인정되어 열린다
- RF2: 배포가 바뀐 뒤 캐시된 옛 페이지에서 맞는 비밀번호를 내어 암호화 파일이 404가 됨 → `ACCESS DENIED`가 아니라 `LOAD FAILED // CHECK CONNECTION OR RELOAD`가 보인다
- RF3: 원본을 `deck.html`이나 `송년회.html`처럼 다른 이름으로 저장소 안에 둠 → 테스트가 그 파일 이름을 알려 주며 실패한다
- RF4: 짧은 비밀번호, 한글이 든 비밀번호, 서로 다른 두 비밀번호로 암호화 도구를 실행함 → 도구가 실패하고 기존 `content/rewind.bin`은 바뀌지 않는다
- RF5: `crypto.subtle`이 없는 환경(HTTP 주소, 오래된 브라우저)에서 엶 → 아무 반응 없는 폼 대신 `UNSUPPORTED BROWSER`가 보인다
