# Design

## Context

- 원본의 스크립트는 단계마다 `.step` 요소를 두고, 펼친 것에 `shown` 클래스를 붙인다. 아직 펼치지 않은 단계는 `opacity: 0`이라 빈자리만 남는다. 모든 단계를 펼친 뒤의 입력은 다음 장으로 넘어간다.
- 쪽 번호도 숨겨져 있어서(theme-rewind-deck) 마지막 단계인지 화면으로 알 방법이 없다.
- 잘못 넘겼을 때 `←`를 누르면 이전 장의 모든 단계가 펼쳐진 상태로 돌아간다. 되돌리는 길은 이미 있고, 없는 것은 누르기 전의 신호다.

## Fix

`src/deck-theme.css`에 규칙을 하나 더한다. 펼치지 않은 `.step`이 없고 마지막 장이 아닌 `.slide`의 `::after`에 표시를 그린다.

```css
/* cue: every step is out, so the next press leaves this slide (show-next-slide-cue) */
.slide:not(:has(.step:not(.shown)), :last-child)::after {
  content: "NEXT ▶"; position: absolute; right: 40px; bottom: 22px; padding: 0 14px;
  background: #70FF9D; color: #030E0A; font: 700 24px/36px "IBM Plex Mono", "Malgun Gothic", monospace;
}
```

저장소 밖 시제품으로 실제 발표 자료를 로컬 Chrome(headless)에서 처음부터 끝까지 한 단계씩 넘겨 보았다. 36장의 158개 상태 모두에서 표시가 있는 것과 다음 입력이 장을 넘기는 것이 일치했다. 전환이 끝난 화면에서 표시와 겹치는 내용은 글꼴이 있을 때도 막았을 때도 없었다. `←`로 이전 장에 돌아왔을 때도 표시가 나왔다.

묻지 않고 정한 것(사용자의 질문은 "어떻게 해결할까"였고 방식은 정해져 있지 않았다):

- **막지 않고 알린다.** 장이 바뀌기 직전에 한 번 더 눌러야 넘어가게 하는 방법은 버렸다. 모든 장에서 누르는 횟수가 늘고, 연달아 누르면 그대로 넘어가며, 원본과 같은 조작을 제공한다는 기존 요구사항도 바꿔야 한다. 대신 표시를 보지 않고 빠르게 두 번 누르는 실수는 이 change가 막지 못한다.
- **발표자 전용 창을 만들지 않는다.** 청중에게 표시가 보이지 않는 장점이 있지만, 창 두 개를 맞추는 코드가 필요하고 발표자가 공유 창과 다른 창을 함께 봐야 한다.
- **남은 단계 수는 보여 주지 않는다.** 필요한 것은 "다음에 누르면 넘어가는가" 하나이고, 숫자는 뒤에 나올 내용의 양을 청중에게 미리 알린다.
- **CSS로만 만든다.** 원본을 고치면 비밀번호로 다시 암호화해야 한다. `:has()`를 모르는 오래된 브라우저는 이 규칙만 무시하므로 표시가 없을 뿐 발표 자료는 그대로 열린다.
- **마지막 장은 `:last-child`로 뺀다.** 원본은 장을 `#stage`의 마지막 자식들로 차례로 붙인다.
- 표시에는 애니메이션을 넣지 않는다. 문구는 사이트처럼 영어이고 색은 허용 팔레트 안의 것이다.

## Callers checked

- `tools/build.mjs`의 `build()` (`/rewind/`), direct: changes, 읽은 테마를 그대로 넘기므로 페이지의 `<template>` 안에 규칙이 하나 늘어난다
- `src/render.mjs`의 `renderRewind` (`/rewind/`), through `build`: changes, `<template>`의 내용만 늘고 비밀번호 화면의 모양과 문구는 그대로다
- `src/rewind.mjs`의 브라우저 시작 코드 → `withTheme` (`/rewind/`), through `renderRewind`: changes, 열린 발표 자료에 표시가 나온다. 코드는 바꾸지 않는다
- `src/render.mjs`의 `renderMain`, `renderLineup`, `renderTimetable` (세 페이지), through `build`: unchanged, `deckTheme`을 쓰지 않는다
- `tests/rewind.test.mjs`의 테마 테스트 (테스트), direct: unchanged, 색, `.pageno`, `<template>` 검사는 새 규칙이 있어도 그대로 통과해야 한다
