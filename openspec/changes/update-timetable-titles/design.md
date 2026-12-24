# Design

## Context
시간표의 내용은 `content/program.json`의 `timetable`에만 있고, `/timetable/` 페이지는 이 값을 그대로 그린다. 세션을 더하고 옮기는 데 코드를 고칠 필요는 없다.

저장소는 공개다. 이 문서, 데이터, 커밋 메시지에는 세션의 실제 내용을 적지 않는다(`content/README.md`의 규칙).

## Fix
- `timetable`을 proposal.md의 네 항목으로 바꾼다. 키는 `start`, `end`, `stage`, `title`만 쓰고 `name`은 넣지 않는다.
- 공개된 제목 세 개는 대소문자와 기호까지 그대로 쓴다(`____`는 밑줄 네 개). 새로 더하는 첫 제목 `BOOTING RE_LIVE.EXE`는 `RESTORING 2026.BAK`과 같은 "동작 + 파일명" 형식으로 맞춘다. 새 제목도 세션의 내용을 직접 말하지 않는다.
- 마지막 세션의 끝 시각은 다른 세션처럼 1시간으로 잡은 `23:00`이다. 사용자가 이 시각이 든 표를 승인했다. 끝나는 시각을 열어 두려면 `23:00+`로 적는다.
- 스테이지는 사용자가 정한 대로 시작 시각 순서로 `ROOT`, `HASSIUM`, `ROOT`, `HASSIUM`이다.
- `src/`와 `content/README.md`는 고치지 않는다. 네 항목은 지금의 `validateProgram()`을 오류 없이 통과한다.
- 테스트도 고치지 않는다. `tests/site.test.mjs`의 `checkTimetable()`이 실제 `program.json`의 모든 세션이 시작 시각 순으로 나오고 그 밖의 세션은 없는지 이미 검사한다. 제목 문자열을 테스트에 따로 적으면 제목을 바꿀 때마다 두 곳을 고쳐야 한다.

## Callers checked
- `validateProgram()` (빌드), direct: unchanged, 네 항목이 지금 규칙을 통과한다
- `renderTimetable()` (`/timetable/`), direct: changes, 표와 목록에 새 세션 4개가 나온다
- `timetableTable()` / `timetableRows()` (`/timetable/`, 너비 900px 이상), through `renderTimetable()`: changes, 행이 3개에서 4개가 된다
- `timetableListHtml()` / `timetableList()` (`/timetable/`, 너비 900px 미만), through `renderTimetable()`: changes, 항목이 3개에서 4개가 된다
- `renderMain()` (`/`), none: unchanged, `timetable`을 읽지 않는다
- `renderLineup()` (`/lineup/`), none: unchanged, `timetable`을 읽지 않는다
- `renderRewind()` (`/rewind/`), none: unchanged, `timetable`을 읽지 않는다
- `tests/layout/prepare.mjs` (로컬 레이아웃 검사), direct: changes, 실제 데이터를 쓰므로 새 시간표를 재게 된다
