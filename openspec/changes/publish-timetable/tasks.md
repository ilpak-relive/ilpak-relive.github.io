# Tasks

## 1. 시간표 공개

- [x] 1.1 `tests/site.test.mjs`에 실제 `content/program.json`으로 빌드하는 테스트를 더한다. 타임테이블 페이지의 표와 목록에 파일의 세션이 시작 시각 순으로 모두 있고 그 밖의 세션은 없으며, `ACCESS LOCKED`는 시간표가 비었을 때만 보이고, 페이지에 `rewind`가 대소문자와 관계없이 없다. 시간표를 채운 데이터와 비운 데이터 모두에서 통과하는지 확인한다.
- [x] 1.2 `content/program.json`의 `timetable`에 proposal.md의 세 항목을 넣는다. 테스트 1.1과 "the real program.json passes validation"이 통과하는지 확인한다.
- [x] 1.3 `content/README.md`에서 시간표가 잠겨 있다는 설명을 고치고, 알리지 않은 세션 내용을 데이터, 커밋 메시지, OpenSpec 문서에 적지 않는다는 규칙을 더한다. README 예시 테스트가 통과하는지 확인한다.

## 2. 통합 확인

- [x] 2.1 `node --test tests/*.test.mjs`를 모두 돌려, 메인·라인업·`/rewind/` 페이지와 잠금 상태의 결과를 고정하는 기존 테스트가 고치지 않고도 통과하는지 확인한다.
- [x] 2.2 `tools/layout-check.sh`를 돌리고, 360px과 1280px에서 타임테이블 화면을 본다. 가로 스크롤이 없고, 세 제목이 잘리지 않으며, `____`가 빈칸으로 읽히는지 확인한다.

## Workflow follow-up

- `main`에 push하면 배포된다. 한 번 push한 제목은 git 기록에 남는다.
