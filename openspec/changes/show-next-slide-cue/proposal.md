# Proposal

## Why

발표 자료는 한 장 안에서 내용을 한 단계씩 펼치는데, 남은 단계가 있는지 알려 주는 것이 화면에 없다. 그래서 발표자가 마지막 단계인 줄 모르고 한 번 더 눌러 다음 장까지 넘겨 버린다. 장을 다 펼친 순간에만 작은 표시를 띄우면, 누르기 전에 다음 입력이 장을 넘긴다는 것을 알 수 있다.

## What Changes

- 장의 모든 단계가 펼쳐지면 오른쪽 아래(숨긴 쪽 번호가 있던 자리)에 `NEXT ▶` 표시가 나온다. 이 표시가 있을 때 누르면 다음 장으로 넘어가고, 없을 때 누르면 같은 장에서 다음 내용이 나온다.
- 펼칠 단계가 없는 장에서는 처음부터 나온다. 마지막 장에서는 넘어갈 장이 없으므로 나오지 않는다.
- 넘기는 키, 클릭, 단계 순서는 바꾸지 않는다. 화면을 공유하면 청중에게도 표시가 보인다.
- 원본 HTML과 `content/rewind.bin`은 그대로다. 다시 암호화하거나 비밀번호를 넣을 일이 없다.

## Capabilities

### New Capabilities

없음.

### Modified Capabilities

- `rewind-page`: 다음 입력이 장을 넘기는지 알려 주는 표시에 관한 요구사항을 더한다.

## Impact

- 바뀌는 코드: `src/deck-theme.css`(규칙 하나), `tests/rewind.test.mjs`, `content/README.md`.
- 확인한 호출부: `src/deck-theme.css`는 `tools/build.mjs`의 `build()`만 읽고, `renderRewind`를 거쳐 `/rewind/` 페이지에만 들어간다. 다른 세 페이지는 바뀌지 않는다.
- 새 의존성은 없다.
