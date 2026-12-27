# Tasks

발표 자료의 문장, 화면 캡처, 비밀번호는 저장소와 이 change의 문서에 넣지 않는다.

## 1. 표시 더하기

- [x] 1.1 `tests/rewind.test.mjs`에 `theme:` 테스트를 하나 더해 실패하는 것을 본 뒤, design.md의 규칙을 `src/deck-theme.css`에 더한다. 테스트가 볼 것: `NEXT ▶`를 그리는 규칙이 정확히 하나이고, 선택자가 `.slide:not(:has(.step:not(.shown)), :last-child)::after`이며, 다른 선택자와 묶여 있지 않다(`:has()`를 모르는 브라우저가 다른 규칙까지 버리지 않게). 확인: `node --test --test-name-pattern="theme:" tests/rewind.test.mjs`
- [x] 1.2 `content/README.md`의 `rewind.bin` 절에 더한다: 오른쪽 아래의 `NEXT ▶`는 다음 입력에 장이 넘어간다는 뜻이고, 잘못 넘겼으면 `←`로 돌아온다. 원본의 `.step`과 `.shown` 클래스 이름에 기대므로 이름을 바꾸면 테마도 고쳐야 한다. 확인: 적은 클래스 이름이 `src/deck-theme.css`의 규칙과 같다

## 2. 통합 확인

- [x] 2.1 `node --test tests/*.test.mjs`가 모두 통과한다. 기존 색, 쪽 번호, `<template>`, 세 페이지 테스트를 고치지 않고 통과해 unchanged 호출부를 확인한다
- [x] 2.2 저장소 밖 임시 폴더에서 실제 발표 자료에 `src/deck-theme.css`를 `withTheme`으로 입혀 로컬 Chrome으로 연다. 36장의 모든 단계를 넘기며 표시가 있는 상태와 다음 입력이 장을 넘기는 상태가 모두 일치하는지, 전환이 끝난 뒤 표시와 겹치는 내용이 없는지(글꼴이 있을 때와 막았을 때), 마지막 장에는 표시가 없는지 확인한다. 원본 사본과 캡처는 저장소에 넣지 않는다

## Workflow follow-up

- `main`에 push하면 배포된다. 발표 전에 배포된 `/rewind/`를 새로 고쳐 표시가 나오는지 본다.
