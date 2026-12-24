## MODIFIED Requirements

### Requirement: 세 페이지 구성과 이동
안내 사이트는 메인(`/`), 라인업(`/lineup/`), 타임테이블(`/timetable/`) 세 페이지로 이루어져야 한다(MUST). 모든 페이지는 세 페이지로 가는 내비게이션 `00_MAIN`, `01_LINEUP`, `02_TIMETABLE`을 가지고, 지금 보고 있는 페이지를 표시해야 한다(MUST). 사이트가 하위 경로(예: `/ilpak-relive/`)에 배포되어도 링크와 이미지가 깨지지 않아야 한다(MUST). 같은 주소 아래의 `/rewind/`는 안내 사이트의 페이지가 아니며 `rewind-page` 스펙을 따른다. 이 스펙에서 "모든 페이지"와 "사이트"는 위의 세 페이지를 가리킨다. 세 페이지는 `/rewind/`를 링크하거나 언급하지 않아야 한다(MUST NOT).

#### Scenario: 내비게이션으로 이동
- **WHEN** 동창이 메인 페이지에서 `01_LINEUP`을 누른다
- **THEN** 라인업 페이지가 열리고, 그 페이지의 내비게이션에서 `01_LINEUP`이 현재 페이지로 표시된다

#### Scenario: 하위 경로 배포
- **WHEN** 사이트가 `https://<계정>.github.io/ilpak-relive/` 아래에 배포된 상태에서 세 페이지를 차례로 연다
- **THEN** 모든 내비게이션 링크, CSS, 이미지 요청이 404 없이 응답한다

#### Scenario: 내비게이션에 없는 페이지
- **WHEN** 세 페이지의 내비게이션과 모든 링크를 검사한다
- **THEN** 내비게이션 항목은 `00_MAIN`, `01_LINEUP`, `02_TIMETABLE` 셋뿐이고, `/rewind/`로 가는 링크가 없다
