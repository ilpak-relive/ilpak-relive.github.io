# Proposal

## Why

`/rewind/`의 비밀번호 화면은 사이트와 같은 녹색 레트로 테마인데, 비밀번호를 넣으면 열리는 발표 자료는 분홍·주황·남색의 원래 디자인 그대로라서 다른 사이트처럼 보인다. 발표 자료를 여는 순간 사이트 테마를 입히면 암호화된 자료를 건드리지 않고 나머지 페이지와 이어진다.

## What Changes

- 열린 발표 자료가 행사 사이트의 테마로 보인다: 녹색 모노크롬 팔레트, 점과 빛 번짐이 있는 배경, 네 모서리 표시, 픽셀 글꼴 제목, 각진 OS 창 모양의 카드.
- 오른쪽 아래의 쪽 번호는 보이지 않는다.
- 라인 메시지를 보여 주는 대화 장 14개는 라인 대화방처럼 보인다: 사이트의 OS 창 안에 다크모드의 검은 배경, 꼬리 달린 짙은 회색 말풍선과 흰 글자, 둥근 프로필, 말풍선 위의 이름.
- 사진, 프로필, 로고, 캐릭터 그림은 원래 색으로 둔다.
- 발표 자료의 문장, 장 순서, 단계, 조작법, 주소는 바꾸지 않는다.
- 원본 HTML과 `content/rewind.bin`은 그대로다. 다시 암호화하거나 비밀번호를 넣을 일이 없다.
- 비밀번호 화면의 모양은 바꾸지 않는다.

## Capabilities

### New Capabilities

없음.

### Modified Capabilities

- `rewind-page`: 팔레트 규칙이 열린 발표 자료에는 적용되지 않는다던 문장을 없애고, 발표 자료의 모양을 정하는 요구사항을 더한다.

## Impact

- 바뀌는 코드: `src/rewind.mjs`(여는 부분), `src/render.mjs`(`renderRewind`), `tools/build.mjs`(테마 파일 읽기), 새 파일 `src/deck-theme.css`, `tests/rewind.test.mjs`, `tests/site.test.mjs`(색 검사 범위), `content/README.md`.
- 확인한 호출부: `openDocument`는 `src/rewind.mjs`의 브라우저 시작 코드 한 곳, `renderRewind`는 `tools/build.mjs`의 `PAGES` 한 곳에서만 쓴다. `tools/encrypt-rewind.mjs`가 쓰는 암호 함수는 바꾸지 않는다.
- 새 의존성은 없다. 글꼴은 사이트가 이미 쓰는 Galmuri 스타일시트와 IBM Plex Mono다.
