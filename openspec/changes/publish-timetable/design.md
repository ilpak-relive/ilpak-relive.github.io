# Design

## Context
`content/program.json`의 `timetable`이 빈 배열이라 `tools/build.mjs`가 `timetableLocked`를 참으로 두고, 타임테이블 페이지가 `ACCESS LOCKED`를 보여 준다. 항목이 하나라도 있으면 너비 900px 이상에서는 표, 미만에서는 목록이 나온다. 필요한 화면은 이미 있고 데이터만 없다.

저장소는 공개다. 사이트 비밀번호는 파일, 커밋 메시지, OpenSpec 문서를 가리지 않는다.

## Fix
- `timetable`에 proposal.md의 세 항목을 `start`, `end`, `stage`, `title`로 넣는다. 제목은 표에 적힌 대소문자와 기호를 그대로 쓴다(`____`는 밑줄 네 개).
- 출연자 이름(`name`)은 넣지 않는다. 라인업이 공개되어 있어 넣을 수는 있지만, 티저에서는 이름을 직접 말하지 않는다.
- 제목이 가리키는 실제 내용은 데이터, 테스트, 문서, 커밋 메시지 어디에도 적지 않는다. 공개할 때가 되면 `title`만 바꾼다. 이 규칙을 `content/README.md`의 "확정된 값만 넣는다" 절에 한 줄로 적고, 같은 파일의 "시간표는 빈 배열이라 잠겨 있다"를 고친다.
- `src/`는 고치지 않는다. 이 세 항목으로 저장소 밖에 빌드해 보니 검증과 빌드를 통과했다.
- `tests/site.test.mjs`에 실제 `program.json`으로 빌드한 타임테이블 페이지를 검사하는 테스트를 더한다. 제목과 시간대는 파일에서 읽어 비교하므로, 나중에 제목을 바꿔도 테스트를 고칠 필요가 없다.

## Callers checked
- `validateProgram()` (빌드), direct: unchanged, 세 항목이 지금 규칙을 통과한다
- `renderTimetable()` (`/timetable/`), direct: changes, 잠금 창 대신 표와 목록이 나온다
- `renderMain()` (`/`), none: unchanged, `timetable`을 읽지 않는다. `LINEUP.EXE` 창은 라인업만 본다
- `renderLineup()` (`/lineup/`), none: unchanged, `timetable`을 읽지 않는다
- `renderRewind()` (`/rewind/`), none: unchanged, `timetable`을 읽지 않는다
- `tests/layout/prepare.mjs` (로컬 레이아웃 검사), direct: changes, 실제 데이터를 쓰므로 공개된 시간표를 재게 된다
- `tests/site.test.mjs`의 잠금 테스트, none: unchanged, `tests/fixtures/program-locked.json`으로 빌드한다
