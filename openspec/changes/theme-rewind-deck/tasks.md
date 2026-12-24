# Tasks

발표 자료의 문장, 화면 캡처, 비밀번호는 저장소와 이 change의 문서에 넣지 않는다. 테스트는 지어낸 자료를 쓴다.

## 1. 여는 순간 테마 넣기

- [x] 1.1 `tests/rewind.test.mjs`에 `withTheme` 테스트를 더하고 `src/rewind.mjs`에 `withTheme(html, theme)`를 만든다. 확인할 것: 테마가 첫 `</head>` 바로 앞에 들어가고 나머지 글자는 그대로다, `</HEAD>`도 찾는다, 본문에 `</head>`가 또 있어도 한 번만 넣는다, 테마 속 `$&`와 `$1`이 그대로 남는다, `</head>`가 없으면 html을 그대로 돌려준다. 확인: `node --test --test-name-pattern="theme:" tests/rewind.test.mjs`
- [x] 1.2 이 폴더의 `theme.css`를 `src/deck-theme.css`에 옮기고, `build()`가 읽어 `renderRewind`의 `<template>`에 넣는다. 브라우저 시작 코드가 `withTheme`으로 연다. 테스트로 확인할 것: 페이지에 `<template>`이 하나이고 그 안에 글꼴 링크 둘과 `src/deck-theme.css`의 내용이 있다, `</`가 든 테마는 빌드를 멈추고 옛 출력을 남긴다, 기존 "shows only the confirmed English copy" 테스트는 `<template>`을 뺀 화면 문구가 그대로인지 본다. 확인: `node --test tests/rewind.test.mjs`
- [x] 1.3 색 검사를 design.md의 "색 테스트"대로 나눈다: `tests/site.test.mjs`는 `rewind/index.html`의 `<template>`을 빼고 검사하고, `tests/rewind.test.mjs`의 새 테스트는 `src/deck-theme.css`에서 라인 색이 `.chat-room` 규칙에만 있고 나머지는 모두 허용 팔레트이며 색 함수와 색 이름이 없음을 본다. 1.2와 함께 구현한다. 확인: `node --test tests/site.test.mjs`와 `node --test --test-name-pattern="theme:" tests/rewind.test.mjs`
- [x] 1.4 `content/README.md`의 `rewind.bin` 절에 더한다: 테마는 `src/deck-theme.css`가 열 때 입히므로 원본에 넣지 않아도 되고, 원본의 클래스나 `:root` 변수 이름을 바꾸면 이 파일도 맞춰야 한다. 확인: 문서에 적은 파일 경로가 실제로 있다
- [x] 1.5 대화방을 라인 다크모드 색으로 바꾼다. `tests/rewind.test.mjs`의 색 테스트가 design.md의 네 색을 `.chat-room` 규칙에서만 허용하고 배경, 말풍선, 글자에 쓰이는지 보게 고친 뒤 `src/deck-theme.css`를 바꾼다. 실제 발표 자료로 3.1과 3.2의 확인을 다시 한다. 확인: `node --test --test-name-pattern="theme:" tests/rewind.test.mjs`
- [x] 1.6 오른쪽 아래의 쪽 번호를 숨긴다. `tests/rewind.test.mjs`에 테마가 `.pageno`를 `display: none`으로 숨기는지 보는 테스트를 더한 뒤 `src/deck-theme.css`를 바꾼다. 실제 발표 자료로 36장 모두 쪽 번호가 보이지 않는지 확인한다(3.1의 다른 확인도 다시 한다). 확인: `node --test --test-name-pattern="theme:" tests/rewind.test.mjs`

## 2. 바뀌지 않아야 하는 것

- [x] 2.1 이 change 전 커밋을 저장소 밖 임시 폴더에 빌드한 결과와 비교해 `index.html`, `lineup/index.html`, `timetable/index.html`, `assets/styles.css`, `rewind/deck-*.bin`의 바이트가 같다. 확인: 파일마다 `cmp`
- [x] 2.2 테스트 전체가 통과한다. 암호화 도구, `startGate`, 색 규칙, "다른 파일이 주소를 언급하지 않음" 테스트가 함께 통과해 `## Callers checked`의 unchanged 호출부를 확인한다. 확인: `node --test tests/*.test.mjs`

## 3. 실제 발표 자료로 확인

- [x] 3.1 저장소 밖 임시 폴더에 원본 사본을 두고 빌드된 페이지의 `<template>`과 `withTheme`으로 연다. 로컬 Chrome에서 36장 모두 모든 단계를 펼쳐, 캔버스를 벗어나거나 쪽 번호와 겹치는 요소가 없음을 글꼴이 있을 때와 막았을 때 각각 확인한다. 대화 장 14개는 모든 메시지가 대화방 창 안에 있고 라인 대화방처럼 보이는지도 확인한다. 그림의 색이 원본과 같은지 눈으로 본다. 360px 너비 iframe에서 캔버스가 화면 너비에 맞는지도 본다. 원본 사본과 캡처는 저장소에 넣지 않는다
- [x] 3.2 같은 임시 폴더에서 지어낸 비밀번호로 원본을 암호화해 빌드하고 HTTP로 띄워 `/rewind/#5`를 연다. 비밀번호를 넣으면 5번 장이 테마를 입고 열리고, 오른쪽 화살표와 클릭으로 넘어가며, 새로 고치면 비밀번호 화면이 테마의 영향 없이 다시 나온다
