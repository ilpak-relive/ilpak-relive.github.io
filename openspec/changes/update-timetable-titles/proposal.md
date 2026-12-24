# Proposal

## Why

타임테이블에는 세션이 3개뿐이지만 확정된 순서는 4개이고, 시간과 스테이지도 달라졌다. 공개된 티저 제목은 그대로 두고 시간표를 확정된 순서에 맞춘다.

## What Changes

- `/timetable/`의 시간표를 세션 4개로 바꾼다. 첫 세션은 새로 더하고, 이미 공개된 세 제목은 글자를 바꾸지 않고 시간과 스테이지만 옮긴다.

  | 시간 | 스테이지 | 제목 |
  |---|---|---|
  | 19:00–20:00 | ROOT | `BOOTING RE_LIVE.EXE` |
  | 20:00–21:00 | HASSIUM | `RESTORING 2026.BAK` |
  | 21:00–22:00 | ROOT | `404: ____ NOT FOUND` |
  | 22:00–23:00 | HASSIUM | `Hs-108.WAV` |

범위 밖: 세션의 실제 내용 공개, 출연자 이름 표시, 화면 모양과 데이터 형식의 변경, 다른 페이지의 변경.

## Capabilities

### New Capabilities

없음

### Modified Capabilities

없음. 시간표 데이터의 값만 바뀌고, `event-info-page`의 "라인업·시간표 잠금과 공개"가 정한 동작은 그대로다.

## Impact

- 데이터: `content/program.json`의 `timetable`
- `timetable`을 읽는 곳은 검증(`src/validate.mjs`), 빌드(`tools/build.mjs`), `/timetable/` 페이지(`src/render.mjs`의 `renderTimetable()`)다. 바뀌는 페이지는 `/timetable/` 하나다.
