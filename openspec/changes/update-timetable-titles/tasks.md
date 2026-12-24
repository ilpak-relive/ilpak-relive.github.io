# Tasks

## 1. 시간표 바꾸기

- [x] 1.1 `content/program.json`의 `timetable`을 proposal.md의 네 항목으로 바꾼다. `node --test tests/site.test.mjs`에서 실제 `program.json`을 쓰는 검증 테스트와 타임테이블 페이지 테스트가 통과하는지 확인한다.

## 2. 통합 확인

- [x] 2.1 `node --test tests/*.test.mjs`를 모두 돌려, 메인·라인업·`/rewind/` 페이지의 결과를 고정하는 기존 테스트가 고치지 않고도 통과하는지 확인한다.
- [x] 2.2 `tools/layout-check.sh`를 돌리고, 360px과 1280px에서 타임테이블 화면을 본다. 가로 스크롤이 없고, 네 세션이 순서대로 보이며, 제목이 잘리지 않는지 확인한다. 이 스크립트는 `python3`와 로컬 Chrome이 필요하다. Windows에서는 `CHROME`에 Chrome 경로를 넘기고, 그래도 돌지 않으면 돌리지 못했다고 적고 화면만 직접 확인한다.

## Workflow follow-up

- `main`에 push하면 배포된다. 한 번 push한 제목은 git 기록에 남는다.
