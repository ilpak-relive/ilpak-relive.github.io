# Design

## Context

배경과 범위는 proposal.md에 있다. 설계를 좌우하는 현재 상태는 다음과 같다.

- `tools/build.mjs`의 `build()`가 `src/render.mjs`로 세 페이지의 HTML을 만들어 `dist/`에 평문으로 쓴다. 내용을 모두 검증한 뒤에야 `dist/`를 지운다. `main`에 push하면 `.github/workflows/pages.yml`이 Node 22로 테스트, 빌드, 배포를 한다. 빌드가 실패하면 이전 배포본이 남는다.
- 저장소는 공개다. 페이지 문구는 소스에 평문으로 있고, 이 change는 그것을 숨기지 않는다(proposal의 범위 밖). npm 패키지와 `package.json`이 없다.
- `/rewind/`에는 이미 비밀번호 화면이 있다. `src/rewind.mjs`가 화면의 동작과 암호 함수를 가지고, 빌드가 이 파일을 페이지에 인라인 모듈로 넣는다. 스타일은 `src/styles.css`의 `gate-` 클래스다. `add-rewind-page`와 `theme-rewind-deck`은 구현이 끝났고 아직 아카이브되지 않았다.
- `tests/rewind.test.mjs`는 `/rewind/` 밖의 배포 파일에 `rewind`라는 글자가 없는지 검사한다.
- 세 페이지에는 `<script>`가 없다. 움직임은 모두 CSS 애니메이션이라 문서가 그려질 때 시작한다. 페이지 HTML은 가장 큰 메인이 약 28KB다.
- `src/styles.css`에는 본문 문구가 없다. 주석에 `70%`가 있을 뿐이다. 다른 배포 파일은 `og-image.png`와 `favicon.svg`다.
- 실험: D1~D5의 방식으로 지금 빌드 결과를 잠근 시제품을 저장소 밖에서 만들어 Windows Chrome(headless)으로 열었다. 처음에는 비밀번호 화면이 나왔고, 맞는 비밀번호를 내자 68ms 만에 메인 페이지가 열렸다. 라인업으로 이동, 뒤로 가기, 새로 고침에서는 묻지 않고 열렸다. 저장된 열쇠를 틀린 값으로 바꾸자 비밀번호 화면이 다시 나왔다. 자동으로 열릴 때 `document.readyState`는 `interactive`였고, 예외는 없었으며, 방문 기록이 늘지 않았다.

## Goals / Non-Goals

**Goals:**

- 사이트만 보는 사람은 소스 보기로도 본문을 읽을 수 없다.
- 비밀번호가 없거나 잘못되면 평문이 배포되는 대신 배포가 멈춘다.
- 한 번 연 브라우저에서는 비밀번호 화면이 깜빡이지도 않고 바로 열린다.
- 연 뒤의 세 페이지는 지금과 바이트까지 같은 HTML이다. `/rewind/`의 HTML도 바이트까지 같다.

**Non-Goals:**

- 저장소와 git 기록에 있는 문구를 숨기는 일
- 작정하고 비밀번호를 대입하는 사람을 막는 일. 같은 내용이 공개 저장소에 있어 이득이 없다.
- 사람마다 다른 비밀번호, 잠그기 버튼, 기억의 만료
- `/rewind/`의 비밀번호, 화면, 기억하지 않는 동작을 바꾸는 일

## Decisions

### D1: 빌드가 세 페이지를 암호화하고, 비밀번호는 환경 변수로 받는다

`build()`는 세 페이지를 지금처럼 만든 뒤 각각 암호화해, 비밀번호 화면(D4) 안에 담아 쓴다. 비밀번호는 옵션 `sitePassword`로 받고 기본값은 `process.env.SITE_PASSWORD`다. 명령줄 옵션은 더하지 않는다. 셸 기록과 프로세스 목록에 남기 때문이다.

워크플로의 Build 단계에만 `env: SITE_PASSWORD: ${{ secrets.SITE_PASSWORD }}`를 준다. `build` job에는 `environment:`가 없으므로 **저장소 secret**으로 등록해야 한다. `github-pages` environment의 secret은 이 job에 전달되지 않는다. Test 단계는 지어낸 비밀번호를 쓰므로 secret이 필요 없다.

버린 대안:
- 화면만 가리기: 소스 보기로 내용이 보인다.
- 암호화한 페이지를 로컬에서 만들어 커밋하기: `/rewind/`와 달리 라인업과 시간표를 고칠 때마다 사람이 다시 암호화해야 하고, 잊으면 옛 내용이 배포된다.
- 배포 워크플로에서 StatiCrypt 쓰기: 첫 npm 의존성이 되고 화면을 사이트 모양으로 맞추려면 템플릿을 새로 써야 한다.

### D2: 비밀번호 규칙과 실패

`src/site-lock.mjs`의 `sitePasswordProblem(password: string | undefined): string | null`이 까닭을 돌려준다. 앞뒤 공백을 없앤 뒤 차례로 검사한다.

| 조건 | 문구 |
|---|---|
| 없거나 비어 있음 | `SITE_PASSWORD: not set (the password that opens the event pages)` |
| U+0020~U+007E 밖의 문자 | `SITE_PASSWORD: use only ASCII letters, digits, symbols and spaces` |
| 6자 미만 | `SITE_PASSWORD: use at least 6 characters` |

- `build()`는 까닭이 있으면 `ProgramError`를 던진다. 검사 시점은 지금 있는 JSON, `rewind.bin`, `rewind.mjs`, `deck-theme.css` 검사 뒤, `rm(out)` 앞이다. 그래서 지금 있는 실패의 메시지가 바뀌지 않고 이전 `dist/`가 남는다. 메시지에 비밀번호를 넣지 않는다.
- 한글을 막는 까닭은 `/rewind/`와 같다. 비밀번호 입력란에서는 한글을 칠 수 없다. 대소문자는 구별한다.
- 사용자가 "따로, 짧게"를 골랐다. 6자는 짧은 영어 단어 하나와 숫자 정도를 허용하는 하한이다. 숫자만 쓴 비밀번호나 흔한 단어는 막지 않는다(Risks).
- `/rewind/`의 비밀번호와 같은지는 검사하지 않고 `content/README.md`에서 다르게 정하라고 안내한다.

### D3: 암호 방식

PBKDF2-HMAC-SHA-256 600,000회로 32바이트 열쇠를 만들고 AES-256-GCM으로 암호화한다. WebCrypto만 쓴다.

- 솔트는 UTF-8 `ilpak-event-site`(16바이트)로 고정한다. 세 페이지와 모든 빌드가 같은 비밀번호에서 같은 열쇠를 얻어야 기억한 열쇠(D5)가 계속 통한다. 솔트가 빌드마다 바뀌면 배포할 때마다 모두에게 다시 묻게 된다. StatiCrypt도 이 까닭으로 솔트를 고정한다.
- IV 12바이트는 페이지마다, 빌드마다 새 난수다. 열쇠가 같으므로 IV를 고정하거나 되풀이하면 안 된다.
- 담는 형식은 `base64(IV ‖ 암호문과 16바이트 태그)`다. 평문은 페이지 HTML의 UTF-8 바이트다.
- 열쇠는 빌드 한 번에 한 번만 만든다.

### D4: 새 파일 `src/site-lock.mjs`와 비밀번호 화면

`src/site-lock.mjs`는 아무것도 import하지 않는다. 빌드와 테스트가 import하고, 빌드가 파일 내용을 세 페이지의 `<script type="module">`에 그대로 넣는다. 화면과 암호문과 스크립트가 HTML 한 파일에 있어 서로 다른 배포본이 캐시에서 섞이지 않고, 따로 받는 파일이 없어 받기 실패 상태도 없다. 파일에 `</script`와 `rewind`를 쓰지 않는다.

- `STORAGE_KEY = "ilpak-site-key"`
- `sitePasswordProblem(password)`: D2
- `deriveSiteKey(password: string): Promise<string>`: 앞뒤 공백을 없앤 비밀번호로 만든 열쇠 32바이트의 base64
- `encryptPage(html: string, key: string): Promise<string>`, `decryptPage(payload: string, key: string): Promise<string>`: D3의 형식. 열쇠가 틀리면 `decryptPage`가 거부된다
- `startSiteLock({ gate, form, input, button, status, subtle, storage, open }): Promise<void>`: D5의 동작. 앞의 다섯은 DOM 요소, `subtle`은 `crypto.subtle` 또는 `undefined`, `storage()`는 `localStorage`를 돌려주는 함수(막힌 브라우저에서는 부를 때 예외가 난다), `open(html)`은 문서를 바꾸는 함수다
- 파일 끝에서 `typeof document !== "undefined"`일 때만 `startSiteLock`을 부른다. `open`은 `document.open()`, `document.write(html)`, `document.close()`다. `/rewind/`에서 확인된 방식이고, 연 문서의 상대 링크가 그대로 동작하며, CSS 애니메이션이 그때 처음부터 시작한다

`src/render.mjs`에 `renderSiteLock(ctx, { title, payload })`를 더한다. `ctx.siteLockScript`가 스크립트 내용이다. `title`은 그 페이지의 지금 `<title>`이며, 세 페이지의 제목을 `PAGE_TITLES = { main, lineup, timetable }` 상수로 빼서 페이지와 잠금 화면이 함께 쓴다. `head()`를 그대로 쓰므로 미리보기, noindex, 파비콘 태그가 지금과 같다(사용자가 미리보기를 그대로 두기로 골랐다).

- 본문은 `backdrop()`과 `<main class="gate" hidden>` 안의 `osWindow()`다. 창 제목은 `LOGIN.EXE`, 나머지는 `/rewind/`와 같은 `[???]`(`<h1>`), `ENTER PASSWORD`(`<label>`), 입력란, `OPEN`, 상태 줄이다. `<body>` 클래스는 `page page-gate`다.
- 암호문은 `<form data-page="...">`에 담는다. 입력란에는 `name`을 주지 않는다. 스크립트가 돌기 전에 제출되어도 주소에 비밀번호가 붙지 않는다.
- `hidden`으로 시작해 스크립트가 비밀번호를 물어야 할 때만 보인다. 그래서 기억된 브라우저에서 입력란이 깜빡이지 않는다. `.gate`가 `display: flex`이므로 `src/styles.css`에 `.gate[hidden] { display: none; }`을 더한다.
- `<noscript>`는 숨은 `<main>` 밖에 둔다. 그 안에는 `<div class="gate">`와 같은 `osWindow()`(제목 `LOGIN.EXE`)를 두고, 창 본문은 `JAVASCRIPT IS REQUIRED`(`<p class="gate-status">`) 한 줄이다. 쓸 수 없는 입력란은 보여 주지 않는다.
- 입력란과 버튼의 마크업은 `renderRewind`와 같으므로 `render.mjs` 안의 함수 하나로 뽑아 둘이 쓴다. `/rewind/`의 HTML은 바이트까지 그대로여야 한다.

버린 대안:
- `src/rewind.mjs`를 함께 쓰기: 파일에 `rewind`가 여러 번 나와 세 페이지에 넣을 수 없고, 솔트와 형식과 상태가 다르다. 겹치는 것은 열쇠 만들기 몇 줄이다.
- 공용 암호 파일을 만들어 빌드가 이어 붙이기: `import`와 `export`를 고쳐 쓰는 묶음 단계가 새로 생긴다.

### D5: 화면의 상태와 기억

`startSiteLock`의 순서는 다음과 같다.

1. `subtle`이 없으면 `gate`를 보이고 `UNSUPPORTED BROWSER`를 쓰고 버튼을 `disabled`로 둔 채 끝낸다.
2. `storage().getItem(STORAGE_KEY)`로 열쇠를 읽는다. 예외가 나면 열쇠가 없는 것으로 본다. 열쇠가 있으면 `form.dataset.page`를 풀어 `open`한다.
3. 열쇠가 없거나 풀기에 실패하면(비밀번호가 바뀜, 값이 깨짐) 안내 없이 `gate`를 보인다. 실패한 열쇠는 지우지 않는다. 다음에 맞는 비밀번호가 덮어쓴다.
4. 폼을 내면 아래 표대로 한다.

| 상태 | 상태 줄 | 동작 |
|---|---|---|
| 빈 입력 | 바뀌지 않음 | 공백뿐이면 입력란에 초점만 준다 |
| 처리 중 | `DECRYPTING...` | 버튼을 `disabled`, 입력란을 `readOnly`로 바꾼다. 이 동안 온 submit은 무시한다 |
| 맞음 | - | 열쇠를 `storage().setItem`으로 저장하고 `open`한다. 저장 예외는 무시하고 연다 |
| 틀림 | `ACCESS DENIED` | 버튼과 입력란을 되돌리고 입력란의 글자를 모두 선택해 초점을 준다 |

기억은 `localStorage`에 열쇠(D3의 base64)로 한다. 비밀번호 글자는 저장하지 않는다. 카카오톡 같은 인앱 브라우저는 링크를 열 때마다 새 창이라 `sessionStorage`로는 매번 다시 묻는다. 열쇠를 저장하면 페이지를 옮길 때마다 600,000회 계산을 하지 않아도 된다. `/rewind/`는 저장소를 쓰지 않으므로 이름이 부딪치지 않는다. 기억 범위는 사용자에게 묻지 않고 정했다.

### D6: 테스트가 잠근 페이지와 연 페이지를 모두 본다

페이지가 암호문이 되면 `dist/`를 훑는 지금의 검사(색, 초대 URL, Space Mono, `rewind` 글자)는 통과하면서도 아무것도 보지 못한다. 그래서 `buildInto`가 연 사본을 만든다.

- `tests/helpers.mjs`에 지어낸 `SITE_PASSWORD_FIXTURE`를 두고 `buildInto(build, { eventPath, programPath, dir })`가 이를 `sitePassword`로 넘긴다. `dir`은 선택이며 없으면 지금처럼 임시 폴더다. 빌드 결과는 `<dir>/dist`에 있고, `<dir>/open`은 그 사본에서 세 페이지만 푼 HTML로 바꾼 것이다.
- 돌려주는 값: `pages.main/lineup/timetable`은 연 HTML(지금 있는 단언이 그대로 돈다), `pages.rewind`는 지금과 같음, 새 `locked.main/lineup/timetable`은 배포되는 HTML, `outDir`은 지금과 같음, 새 `openDir`. `cleanup`은 `dir`을 지운다.
- `dist/`를 훑는 검사는 `outDir`과 `openDir`을 모두 훑는다. `rewind` 글자 검사는 `outDir`에서 `data-page` 값을 지우고 본다. 난수로 만든 base64에 우연히 그 글자가 나올 수 있기 때문이다.
- `tests/site.test.mjs`의 "모든 페이지" 메타 검사(제목, Open Graph, robots, 파비콘)는 `locked`에도 적용한다.
- 새 `tests/site-lock.test.mjs`가 암호 함수, `startSiteLock`의 상태(간단한 가짜 요소), 잠근 페이지의 마크업, 빌드 실패, 평문이 없음을 검사한다. 평문 검사는 가이드 문구 가운데 잠금 화면과 미리보기와 CSS 주석에 정당하게 있는 `[???]`, `×`, `70%`, `2026.12.27 SUN`을 뺀 전부, 참여 안내, 스테이지 표시, 내비게이션, 그리고 공개된 라인업·시간표 픽스처의 이름과 제목을 `outDir`의 모든 파일에서 찾는다. 시간대는 `helpers.mjs`의 `TIME_RANGE`(`19:00–`처럼 시각 뒤에 en dash가 붙은 꼴)로 찾는다. 미리보기의 `19:00 KST`는 이 꼴이 아니라서 걸리지 않는다.
- 워크플로 검사: `pages.yml`에서 `SITE_PASSWORD`가 `secrets.SITE_PASSWORD`로만 한 번 전달되는지 글자로 확인한다.

### D7: 레이아웃 검사는 지어낸 비밀번호로 만든 사본을 본다

`tools/layout-check.sh`는 `dist/`의 페이지를 iframe으로 열어 재므로 잠긴 페이지는 잴 수 없다. 새 `tests/layout/prepare.mjs`가 `buildInto`를 실제 `content/event.json`과 `content/program.json`, `dir: dist-layout`으로 불러 `dist-layout/dist`와 `dist-layout/open`을 만든다. `layout-check.sh`는 `dist/index.html` 확인 대신 이것을 실행한다. 그래서 미리 빌드하거나 실제 비밀번호를 넣을 필요가 없다.

하네스의 `PAGES`는 `/dist-layout/open/index.html`, `/dist-layout/open/lineup/index.html`, `/dist-layout/open/timetable/index.html`, `/dist-layout/dist/rewind/index.html`, `/dist-layout/dist/index.html`(잠금 화면)이다. 첫 항목이 메인이라는 규칙은 그대로다. 저장된 열쇠가 없으므로 잠금 화면은 비밀번호 창을 보인다. `.gitignore`에 `dist-layout/`을 더한다.

버린 대안: 잠그지 않는 빌드 옵션. 실수로 평문을 배포할 길이 생긴다.

### D8: 사용법 문서와 첫 배포 순서

`content/README.md`에 "사이트 비밀번호" 절을 더한다: 비밀번호가 저장소 secret `SITE_PASSWORD`에 있다는 것, `gh secret set SITE_PASSWORD`로 자기 터미널에서 바꾸고 `pages` 워크플로를 다시 실행하면 적용된다는 것, D2의 규칙, `/rewind/`와 다르게 정하라는 것, 바꾸면 모두에게 다시 묻는다는 것, 공개 저장소의 내용은 이 비밀번호로 숨겨지지 않는다는 것, 로컬 빌드에서 환경 변수를 주는 법(PowerShell과 sh, 값이 셸 기록에 남지 않게 입력받는 형태). "잠금을 푸는 순서"의 `node tools/build.mjs` 안내에도 환경 변수가 필요하다고 적는다.

구현하는 에이전트는 실제 비밀번호를 묻거나 받지 않는다. secret은 사용자가 등록한다.

## Impact Map

| Entry point | State touched | Relation to this change | Action | Decisions |
|---|---|---|---|---|
| `node tools/build.mjs` (`main()`) | `dist/`를 새로 씀, `SITE_PASSWORD`를 읽음 | 세 페이지가 암호문을 담은 화면이 되고, 비밀번호가 없으면 실패한다 | 암호화와 검사 | D1, D2, D3, D4 |
| `.github/workflows/pages.yml` | `dist/`를 배포 | secret이 없으면 Build에서 멈춘다 | Build 단계에 `env` | D1, D8 |
| 브라우저의 `/`, `/lineup/`, `/timetable/` | `localStorage`의 `ilpak-site-key`를 읽고 씀 | 비밀번호를 물은 뒤 열린다 | 잠금 화면과 스크립트 | D4, D5 |
| 브라우저의 `/rewind/` | `dist/rewind/`, 공용 CSS | HTML이 바뀌지 않아야 한다 | 뽑아낸 마크업 함수의 출력을 전과 비교 | D4 |
| 링크 미리보기 봇 | 세 페이지의 `<head>` | 스크립트를 돌리지 않으므로 잠근 HTML의 태그를 읽는다 | 같은 `head()` | D4, D6 |
| `tests/helpers.mjs` `buildInto()` (`site`, `unlock`, `rewind` 테스트) | 임시 폴더에 `build()` 실행 | 비밀번호가 필요하고, 읽은 HTML이 암호문이 된다 | 지어낸 비밀번호와 연 사본 | D6 |
| `tests/validate.test.mjs`, `tests/rewind.test.mjs`의 직접 `build()`와 CLI 호출 | 임시 폴더에 `build()` 실행 | 모두 비밀번호보다 앞선 검사에서 실패한다 | 비밀번호 검사를 마지막에 둠 | D2 |
| `tools/layout-check.sh`, `tests/layout/harness.html` | `dist/`를 읽음 | 잠긴 페이지는 잴 수 없다 | 연 사본을 만들어 잼 | D7 |
| `node tools/encrypt-rewind.mjs` | `content/rewind.bin` | 이 change와 상태를 나누지 않는다 | — | — |
| `tools/render-og.sh` | `src/og-image.png` | 미리보기 이미지는 그대로 둔다 | — | — |

How found: `grep -rn "layout-check\|dist/\|tools/build"`와 `grep -n "buildInto\|build(\|outDir" tests/*.mjs`로 `dist/`를 쓰고 읽는 곳을 찾았다. `localStorage`, `sessionStorage`, `SITE_PASSWORD`는 `src/`, `tools/`, `tests/`, `.github/`에 지금 쓰이지 않는다. `styles.css`와 `/rewind/`에 든 본문 문구는 `GUIDE_COPY`와 스테이지, 내비게이션 문구를 하나씩 찾아 확인했다.

## Reuse Map

| Existing code | How it is reused |
|---|---|
| `src/render.mjs` `head()`, `backdrop()`, `osWindow()`, `escapeHtml()`, `renderRewind()`의 폼 마크업 | 잠금 화면의 `<head>`, 배경, 창, 폼 |
| `src/styles.css`의 `.gate`, `.gate-*`, `.window-lock`, `.lock-*` | 잠금 화면의 모양 |
| `src/rewind.mjs` `startGate()`, `openDocument()`의 상태 처리와 문서 바꾸기 | 같은 방식을 따른다. import하지 않는다(D4) |
| `tools/build.mjs` `ProgramError`, `assertInlineScript()`, `PAGES` | 실패 보고, 스크립트 검사. `assertInlineScript`는 파일 이름을 인자로 받게 넓힌다 |
| `tests/helpers.mjs` `buildInto()`, `metaContent()`, `textNodes()`, `GUIDE_COPY` | 새 테스트의 빌드와 검사 |
| `tests/rewind.test.mjs`의 가짜 폼 요소 방식 | `startSiteLock` 테스트 |

## Prior Art

| Source | Practice | Pitfall | Handled by |
|---|---|---|---|
| https://raw.githubusercontent.com/robinmoisson/staticrypt/main/README.md | Pin one public salt for all pages and builds | New salt invalidates remembered keys | D3 |
| https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event | Start page behaviour after unlock | Load-event setup never runs on late content | N/A: 세 페이지에는 스크립트가 없고(`tests/site.test.mjs`의 `all pages: no <script>`) 부팅은 CSS 애니메이션이라 연 문서가 그려질 때 시작한다 |
| https://gist.github.com/Chick3nman/32e662a5bb63bc4f51b847bb422222fd | Use 600k PBKDF2, reject guessable passwords | One GPU tries all 6-digit codes in ~1 min (scaled from benchmark) | D2, D3, Risk |
| https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments | Store it as a repository secret; fail on empty | Environment secrets reach only jobs naming that environment | D1, D2, RF1 |
| https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams | Fresh random IV per encryption | Reused IV under one key breaks AES-GCM | D3 |
| https://github.com/robinmoisson/staticrypt | Scan all output files for body text | Non-HTML files ship unencrypted | D6 |
| https://jakearchibald.com/2016/caching-best-practices/ | Fingerprint or inline the unlock script | Cached HTML and JS from different deploys mismatch | D4 |
| https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage | Guard storage; separate key names per password | Blocked storage throws; all paths share one store | D5, RF3 |

## Risks / Trade-offs

- [짧은 비밀번호는 암호문을 내려받아 대입하면 금방 풀린다. 숫자 6자리는 GPU 한 대로 1분쯤이다] → 받아들인다. 같은 문구가 공개 저장소에 있어 대입할 이득이 없고, 사용자가 짧은 비밀번호를 골랐다. README는 단어를 섞으라고 권한다.
- [미리보기 문구와 이미지로 행사명, 날짜, 시간, 장소는 누구나 본다] → 사용자가 알고 골랐다.
- [secret을 등록하지 않고 push하면 배포가 멈춘다] → 이전 배포본, 곧 잠기지 않은 사이트가 남는다. Migration Plan이 등록을 먼저 하게 한다.
- [배포 뒤 최대 10분쯤 캐시된 옛 평문 페이지가 보일 수 있다] → 받아들인다.
- [열쇠를 `localStorage`에 두면 그 기기를 쓰는 다른 사람도 묻지 않고 연다] → 받아들인다. 지키는 내용이 모임 안내다.
- [iPhone Safari와 카카오톡 인앱 브라우저는 미리 확인하지 못했다] → `/rewind/`와 같은 표준 API만 쓴다. 배포 뒤 사용자가 휴대폰에서 확인한다.
- [JavaScript 없이는 내용을 볼 수 없다] → 암호화의 결과이며 spec을 함께 고친다.

## Migration Plan

1. 코드와 테스트를 구현하고 로컬에서 지어낸 비밀번호로 확인한다.
2. 사용자가 자기 터미널에서 `gh secret set SITE_PASSWORD`를 실행해 실제 비밀번호를 저장소 secret으로 등록한다. **이것이 push보다 먼저다.**
3. `main`에 push한다. 배포 뒤 PC와 휴대폰에서 `/`, `/lineup/`, `/timetable/`, `/rewind/`를 확인하고, 단톡방에 비밀번호를 알린다.
4. 되돌리려면 이 change의 커밋을 revert해 push한다. 남은 `localStorage` 값은 아무 영향이 없다.

## Review Focus

- RF1: secret이 등록되지 않아 `SITE_PASSWORD`가 빈 문자열로 넘어옴 → 빌드가 `SITE_PASSWORD: not set`으로 실패하고 이전 `dist/`가 그대로 남는다
- RF2: 단톡방에서 복사한 비밀번호의 앞뒤에 공백이나 줄바꿈이 붙거나, secret 끝에 줄바꿈이 붙음 → 맞는 비밀번호로 열린다
- RF3: 저장소가 막힌 브라우저(읽거나 쓸 때 예외)에서 맞는 비밀번호를 냄 → 페이지가 열린다. 다음 페이지에서 다시 물을 뿐이다
- RF4: 라인업이나 시간표를 공개한 뒤 배포본의 모든 파일을 검사함 → 이름, 제목, 시간대가 평문으로 어디에도 없다
- RF5: 저장된 열쇠가 base64가 아닌 깨진 값임 → 빈 화면에 멈추지 않고 비밀번호 화면이 보인다
