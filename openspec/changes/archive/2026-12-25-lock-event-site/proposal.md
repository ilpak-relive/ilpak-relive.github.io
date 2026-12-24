# Proposal

## Why

안내 사이트는 주소만 알면 누구나 볼 수 있다. 동창 모임의 안내이므로, 주소로 들어온 외부인에게는 내용이 보이지 않고 비밀번호를 아는 동창만 보게 한다. 행사는 2026-12-27이다.

## What Changes

- **BREAKING** 메인(`/`), 라인업(`/lineup/`), 타임테이블(`/timetable/`)이 모두 비밀번호를 물은 뒤에 열린다. 세 페이지는 비밀번호 하나를 함께 쓴다.
- 배포되는 세 페이지의 본문은 암호화된 형태로만 들어간다. 페이지 소스 보기로도 읽을 수 없다.
- 한 번 연 브라우저에서는 페이지를 옮기거나 다시 방문해도 묻지 않는다. 비밀번호가 바뀌면 다시 묻는다.
- **BREAKING** JavaScript가 꺼진 브라우저에서는 내용 대신 JavaScript가 필요하다는 안내가 보인다.
- 이 비밀번호는 `/rewind/`의 비밀번호와 따로 정한다. 휴대폰으로 치기 쉽게 6자부터 쓸 수 있다. `/rewind/`의 비밀번호와 동작은 바뀌지 않는다.
- 비밀번호는 저장소에 두지 않고 배포할 때 GitHub Actions secret으로 넘긴다. 비밀번호 없이 빌드하면 실패하고 배포되지 않는다.
- 링크 미리보기(행사명, 날짜, 시간, 장소, 이미지)는 지금 그대로 둔다.

범위 밖: 저장소를 비공개로 바꾸거나 소스와 git 기록에 있는 문구를 숨기는 일. 저장소를 찾아보는 사람은 문구를 읽을 수 있고, 사용자가 이를 알고 골랐다.

## Capabilities

### New Capabilities

없음

### Modified Capabilities

- `event-info-page`: 세 페이지가 비밀번호를 물은 뒤 열린다는 요구사항들을 더하고, JavaScript 없이도 정보를 보여 준다는 시나리오를 바꾼다.

## Impact

- 코드: `tools/build.mjs`, `src/render.mjs`, `src/styles.css`, 새 브라우저 스크립트 하나
- 배포: `.github/workflows/pages.yml`의 빌드 단계, 저장소의 새 Actions secret `SITE_PASSWORD`. 첫 push 전에 저장소 관리자가 등록해야 한다.
- 테스트와 도구: `tests/helpers.mjs`, `tests/site.test.mjs`, `tests/unlock.test.mjs`, `tools/layout-check.sh`, `tests/layout/harness.html`
- 문서: `content/README.md`
- 새 의존성은 없다.
