# Proposal

## Why

타임테이블 페이지가 아직 잠겨 있어 동창들은 몇 시에 무엇이 있는지 알 수 없다. 세션의 시간대는 정해졌지만 내용은 당일까지 알리고 싶지 않으므로, 시간대와 함께 추측할 거리만 주는 티저 제목으로 시간표를 공개한다.

## What Changes

- 시간표에 세션 3개를 넣어 공개한다. 타임테이블 페이지의 `[???]`가 시간표로 바뀐다.

  | 시간 | 스테이지 | 제목 |
  |---|---|---|
  | 19:00–20:00 | ROOT | `RESTORING 2026.BAK` |
  | 20:00–21:00 | HASSIUM | `Hs-108.WAV` |
  | 21:00–22:00 | ROOT | `404: ____ NOT FOUND` |

- `content/README.md`에 시간표가 공개되었다는 것과, 아직 알리지 않은 세션 내용을 저장소에 적지 않는다는 규칙을 적는다.

범위 밖: 세션의 실제 내용 공개, 출연자 이름 표시, 화면 모양과 데이터 형식의 변경, 메인 페이지의 문구 변경.

## Capabilities

### New Capabilities

없음

### Modified Capabilities

없음. 시간표 데이터를 채우면 공개된다는 것은 `event-info-page`의 "라인업·시간표 잠금과 공개"에 이미 있는 동작이다.

## Impact

- 데이터: `content/program.json`의 `timetable`
- 테스트: `tests/site.test.mjs`
- 문서: `content/README.md`
- `timetable`을 읽는 곳은 검증(`src/validate.mjs`), 빌드(`tools/build.mjs`), `/timetable/` 페이지(`src/render.mjs`의 `renderTimetable()`)다. 바뀌는 페이지는 `/timetable/` 하나다.
