# Design

## Context

- `src/rewind.mjs`의 `openDocument(html)`이 복호화한 원본을 `document.write`로 그대로 쓴다. 문서가 통째로 바뀌므로 사이트의 `styles.css`는 발표 자료에 닿지 않는다.
- 발표 자료는 1920×1080 캔버스를 화면에 맞춰 줄이는 HTML 하나다. 모양은 `<head>`의 `<style>` 하나가 정하고, 색과 글꼴 대부분이 `:root` 변수(`--pink`, `--bg`, `--display` 등)다. 스크립트가 넣는 색은 멤버 색(`--c`)뿐이다.
- 시제품을 저장소 밖에서 만들어 36장 전체를 모든 단계를 펼친 상태로 확인했다. 캔버스를 벗어나거나 쪽 번호와 겹치는 요소가 없었고, 대화 장 14개의 메시지가 모두 대화방 창 안에 들어갔으며, 글꼴 서버를 막아 대체 글꼴로 띄워도 같았다. `document.write`로 여는 경로와 `#5` 주소도 확인했다. 그 CSS가 이 폴더의 `theme.css`다.

## Fix

- **방식**: 테마를 저장소의 CSS로 두고, 여는 순간 발표 자료의 첫 `</head>`(대소문자 무시) 바로 앞에 끼워 넣는다. 원본의 `<style>`보다 뒤에 오므로 같은 선택자는 테마가 이긴다. 원본을 고쳐 다시 암호화하는 방법은 버렸다: 비밀번호가 필요하고, 결과를 테스트로 지킬 수 없으며, 자료를 고칠 때마다 테마를 다시 챙겨야 한다.
- **`src/deck-theme.css`**: 이 폴더의 `theme.css`를 옮긴다. `.chat-room` 밖에서는 허용 팔레트의 hex 색만 쓰고, 색 함수와 색 이름은 어디에서도 쓰지 않는다. 새 애니메이션은 없다.
- **라인 대화방**: `.chat-room`을 사이트의 OS 창(제목 줄 `LINE.EXE`와 `×`, 둘 다 CSS 생성 문구)으로 만들고 안쪽은 라인처럼 꾸민다. 라인 다크모드를 기준으로 배경 `#111111`, 말풍선 `#333333`, 글자 `#FFFFFF`, 이름 `#B7B7B7`, 둥근 프로필, 이름은 말풍선 위, 사람이 바뀌는 첫 말풍선에만 꼬리. 글꼴은 Noto Sans KR이다. 메시지는 가운데가 아니라 위에서부터 쌓인다.
- **쪽 번호**: 사용자의 요청으로 `.pageno`를 `display: none`으로 숨긴다. 원본의 스크립트가 장마다 넣는 요소라 원본은 고치지 않는다. 몇 번째 장인지는 주소의 `#5`로 알 수 있다.
- **색 테스트**: `tests/site.test.mjs`의 색 검사는 `rewind/index.html`에서 `<template>`을 빼고 본다. 대신 `tests/rewind.test.mjs`가 `src/deck-theme.css`를 규칙별로 검사해, 위의 네 색은 모든 선택자가 `.chat-room`으로 시작하는 규칙에서만 허용한다.
- **`src/render.mjs`**: `renderRewind`가 `<main>` 뒤, 스크립트 앞에 `<template>`을 하나 더한다. 안에는 `GALMURI_CSS_URL`과 `FONTS_URL`을 가리키는 stylesheet 링크 둘과 `<style>`(`ctx.deckTheme`)이 든다. `<template>`의 내용은 비밀번호 화면에 적용되지 않는다. 따로 파일을 받지 않으므로 테마만 실패하는 경우가 없다.
- **`tools/build.mjs`**: `build()`가 `src/deck-theme.css`를 읽어 `deckTheme`으로 넘긴다. `rewindScript`처럼 `dist/`를 지우기 전에 읽고, `</`가 들어 있으면 `<style>`이 일찍 닫히므로 빌드를 멈춘다.
- **`src/rewind.mjs`**: 순수 함수 `withTheme(html, theme)`를 내보낸다. `</head>`가 없으면 html을 그대로 돌려준다. 테마를 못 넣는다고 발표 자료를 못 여는 일은 없어야 하기 때문이다. `String.replace`는 테마 속 `$`를 특수하게 읽으므로 `slice`로 잇는다. 브라우저 시작 코드의 `open`이 `openDocument(withTheme(html, <template의 innerHTML>))`을 부른다. `startGate`와 암호 함수는 바꾸지 않는다.

묻지 않고 정한 것:

- 대화방은 녹색으로 바꾸지 않고 라인의 실제 색에 가깝게 쓴다. 사용자의 요청으로 밝은 모드(하늘색 배경, 흰 말풍선)에서 다크모드로 바꿨다. 라인이 공개한 다크모드 색 값은 찾지 못해 위의 값은 비슷하게 고른 것이다. 창틀은 녹색이라 사이트 테마와 이어진다.
- 시간, 읽음 수, 방 이름은 넣지 않는다. 원본에 없는 정보라 지어내게 된다. 모든 사람이 왼쪽에 서는 배치도 원본의 의도(모두가 함께 보는 방)라서 둔다.
- 대화 장이 아닌 카드 속 인용과 퀴즈는 라인 모양으로 바꾸지 않는다.
- 사진, 프로필, 로고, 캐릭터 그림은 원래 색으로 둔다. 누구인지, 무엇인지 알아보는 것이 내용이라서 녹색으로 물들이지 않는다.
- 한글 제목은 사이트의 Galmuri7이 아니라 같은 묶음의 Galmuri11 Bold를 쓴다. Galmuri7에는 굵은 글꼴이 없고, 획이 많은 한글 제목은 11픽셀 쪽이 읽기 쉽다. 본문 영문과 숫자는 IBM Plex Mono, 한글은 원본의 Noto Sans KR이다.
- 배경의 점과 모서리 표시는 움직이지 않는다. 사이트의 움직이는 바닥 그리드는 넣지 않는다. 발표 글자 뒤에서 움직이면 읽기를 방해한다.
- 저장소와 배포본에 발표 자료의 CSS 클래스 이름(`.quiz-word`, `.award` 등)이 평문으로 들어간다. 어떤 종류의 장이 있는지는 짐작할 수 있지만 문장, 이미지, 멤버 이름은 드러나지 않아 기존 비공개 요구사항을 지킨다.
- 원본에 든 리뷰 모드(`?review`)는 변수로 바뀌는 색만 따라가고 따로 손보지 않는다.

## Callers checked

- `src/rewind.mjs`의 브라우저 시작 코드 (`/rewind/`), direct: changes, `openDocument`에 테마를 넣은 HTML을 넘긴다
- `tools/build.mjs`의 `PAGES` → `renderRewind` (`/rewind/`), direct: changes, `<template>`이 더해진다. 보이는 문구와 모양은 그대로다
- `tools/build.mjs`의 `PAGES` → `renderMain`, `renderLineup`, `renderTimetable` (세 페이지), direct: unchanged, `ctx`에 `deckTheme`이 늘지만 쓰지 않는다
- `tests/rewind.test.mjs`의 `gate()` → `startGate` (테스트), direct: unchanged, `startGate`는 복호화한 원본을 그대로 `open`에 넘긴다
- `tools/encrypt-rewind.mjs` → `encryptDeck`, `decryptDeck`, `normalisePassword`, `passwordProblem` (암호화 도구), direct: unchanged, 이 함수들과 파일 형식을 바꾸지 않는다
- `tools/build.mjs`의 `main()`과 배포 워크플로 (`node tools/build.mjs`), through `build`: unchanged, 명령과 출력 파일 목록이 같다
