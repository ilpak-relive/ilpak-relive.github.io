# Design

## Context
`renderLineup()`이 잠금과 관계없이 `stageLabels()`의 띠와 부제 `2 DISCORD STAGES`를 넣고, `lineupCard()`가 `stage`가 있는 출연자의 카드에 스테이지를 넣는다. 출연자의 스테이지가 비어 있는 지금은 띠가 카드의 열 제목처럼 보인다.

## Fix
- `renderLineup()`에서 `stageLabels()`와 부제를 뺀다. `pageHead()`는 부제가 없으면 `<p class="page-subtitle">`를 만들지 않는다. 부제에 넣을 다른 문구는 지어내지 않는다.
- `lineupCard()`에서 스테이지를 빼고, 쓰는 곳이 없어진 `.card-stage` 스타일을 지운다.
- 라인업 데이터의 `stage`는 지금처럼 선택 항목으로 받고 검사한다. 데이터 형식을 바꿀 까닭이 없다. 화면에 나오지 않는다는 것은 `content/README.md`에 적고, 예시에서는 뺀다.

## Callers checked
- `renderLineup()` (`/lineup/`), direct: changes, 스테이지가 나오는 세 곳이 없어진다
- `renderTimetable()` (`/timetable/`), direct (`pageHead()`, `stageLabels()`): unchanged, 부제를 계속 넘기고 띠를 계속 넣는다
- `renderMain()` (`/`), none: unchanged, 고치는 함수를 부르지 않는다
