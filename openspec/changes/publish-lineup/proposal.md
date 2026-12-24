# Proposal

## Why

라인업 페이지가 아직 잠겨 있어 동창들은 누가 함께하는지 알 수 없다. 참가자가 정해졌으므로 송년회(2026-12-27) 전에 전원을 이름과 프로필 사진으로 공개한다.

## What Changes

- 라인업에 참가자 11명을 넣어 공개한다: HASSIUM, KANE, SAVAT, ROOT, NAMGEL, DOKI, ONGGIBOT, ROPHI, SILVI, BREAD, WAF. 라인업 페이지의 `[???]`가 카드로 바뀌고, 메인의 `LINEUP.EXE` 창은 `[11 ACTS]`와 `ACCESS GRANTED`를 보여 준다. 시간표는 잠긴 채로 둔다.
- 카드에 프로필 사진을 원래 색으로 넣는다. 사진은 `/rewind/` 발표 자료에 든 것을 쓴다. 발표 자료에 없는 WAF의 사진은 구현 뒤에 사용자가 따로 주었다. 사진이 없는 사람이 생기면 이름의 첫 글자를 보여 준다.
- 라인업 항목의 스테이지를 선택 항목으로 바꾼다. 누가 어느 스테이지인지 정해지지 않아 이번에는 비우며, 정해지면 데이터에 적기만 하면 카드에 나온다.
- 참가자의 영문 이름과 프로필 사진을 공개 저장소와 배포본에 평문으로 둔다. 발표 자료의 이미지와 멤버 이름을 평문으로 두지 않는다는 규칙에 이 예외를 둔다. 한 번 push하면 git 기록에 남는다는 것을 사용자가 알고 골랐다.

범위 밖: 시간표 공개, 스테이지 배정, 사이트 비밀번호 잠금(`lock-event-site`), 저장소를 비공개로 바꾸는 일, 메인 페이지의 티저 문구 변경.

## Capabilities

### New Capabilities

없음

### Modified Capabilities

- `event-info-page`: 라인업 카드가 프로필 사진을 보여 주고, 출연자의 스테이지가 없어도 되며, 사진은 녹색 팔레트 규칙의 예외가 된다.
- `rewind-page`: 라인업에 공개한 참가자의 영문 이름과 프로필 사진을 비공개 규칙에서 뺀다.

## Impact

- 데이터: `content/program.json`, 새 폴더 `content/photos/`(사진 11장, 약 186KB)
- 코드: `src/validate.mjs`, `tools/build.mjs`, `src/render.mjs`, `src/styles.css`
- 테스트: `tests/validate.test.mjs`, `tests/unlock.test.mjs`, `tests/site.test.mjs`, `tests/fixtures/`
- 문서: `content/README.md`, `visual/ILPAK_Visual_Guide.md`
- 진행 중인 `lock-event-site`는 같은 빌드와 페이지를 고친다. 먼저 끝나는 쪽에 나중 쪽이 맞춘다.
- 새 의존성은 없다.
