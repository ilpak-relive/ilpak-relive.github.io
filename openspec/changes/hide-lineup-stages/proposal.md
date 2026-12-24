# Proposal

## Why

라인업 페이지의 카드 위에 있는 `ROOT // CH_01`, `HASSIUM // CH_02` 띠가 열 제목처럼 보인다. 출연자의 스테이지는 아직 정해지지 않았는데, 띠 아래의 사람들이 그 스테이지 소속으로 읽힌다. 스테이지는 시간표가 알려 줄 정보이므로 라인업 페이지에서는 보여 주지 않는다.

## What Changes

- 라인업 페이지에서 스테이지 띠, 제목 옆의 `2 DISCORD STAGES`, 출연자 카드의 스테이지를 뺀다. 라인업이 잠겨 있을 때도 같다.
- 타임테이블 페이지는 지금처럼 스테이지를 보여 준다.
- `content/README.md`에 라인업의 `stage`가 화면에 나오지 않는다고 적는다.

## Capabilities

### Modified Capabilities

- `event-info-page`: 스테이지를 타임테이블 페이지에서만 표시한다.

## Impact

- `src/render.mjs`의 `renderLineup()`, `lineupCard()`, `pageHead()`와 `src/styles.css`의 `.card-stage`.
- `pageHead()`와 `stageLabels()`는 타임테이블 페이지도 쓴다. 그 페이지의 결과는 바뀌지 않는다.
- 아직 아카이브하지 않은 `publish-lineup`의 스펙 위에 쓴 변경이다. `publish-lineup`을 먼저 아카이브해야 한다.
