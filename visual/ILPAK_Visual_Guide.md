# ILPAK RE:LIVE — Visual Identity System
Version 1.0 · Retro Digital / CRT Archive Festival

## 1. 디자인 정체성
ILPAK의 연말 결산을 오래된 서버의 재가동과 아카이브 복구에 빗댄 독립적인 음악 페스티벌 스타일. 원더리벳의 레트로 디지털 무드에서 출발하되 자체 로고와 그래픽을 사용한다. 겉은 진지한 페스티벌, 속은 동창들의 인터넷 밈. 진지함 85%, 유머 15%를 기준으로 한다.

**핵심 키워드:** monochrome green, 8-bit bitmap lettering, 16-bit pixel art, CRT terminal, vintage desktop UI, archive recovery, cyberspace perspective grid, subtle scanlines, restrained visual density.

## 2. 고정 디자인 토큰
| 역할 | HEX | 권장 비율 |
|---|---|---:|
| System Black | #030E0A | 55% |
| Dark Forest | #103924 | 20% |
| Phosphor Green | #70FF9D | 15% |
| Pixel Green | #38754D | 7% |
| Terminal White | #D5FFE0 | 3% |

녹색 계열만 사용한다. 본문과 보조 라벨은 밝은 녹색 또는 연녹색, 강조는 Phosphor Green, 팝업 바디는 System Black 계열. 화면이 밝게 번지지 않도록 글자 주변 발광은 최소화한다. RGB/sRGB. 디자인 토큰은 `design_tokens.json`에도 제공한다.

## 3. 타이포그래피
- 로고: `visual/2026_b_logo.svg`. 윗줄 `ILPAK Year-End Party 2026`(고정폭 윤곽 글자)과 아랫줄 픽셀 블록 `Re:LIVE`. 웹에서는 `Re:LIVE`를 Phosphor Green `#70FF9D`, 윗줄을 Terminal White `#D5FFE0`으로 쓴다. SVG 로고는 도형으로 구성되어 폰트 설치 없이 유지된다.
- 슬로건: IBM Plex Mono 계열, 대문자와 넓은 자간.
- 날짜/행동 유도/제목: 갈무리7(Galmuri7) 픽셀 글꼴, Regular. 픽셀이 번지지 않게 8px 배수 크기로 쓴다.
- 터미널: VT323, Pixel Operator 계열 또는 가독성 있는 고정폭 글꼴.
- SVG 템플릿의 편집 가능한 텍스트에는 DejaVu Sans Mono / monospace 대체 서체를 사용했다. 폰트 파일은 포함하지 않는다. 설치 환경에 따라 대체 서체로 표시될 수 있다.
- 영어만 사용. 파일명은 정확한 대소문자·밑줄·확장자를 유지한다.

## 4. 레이아웃 및 그래픽 문법
기본 1080 × 1350 px, 4:5 세로 포스터. 1차 티저 기준:
| 영역 | 권장 비율 | 구성 |
|---|---:|---|
| 헤더 | 7% | ILPAK PRESENTS / 티저 번호 |
| 로고 | 35% | 슬로건, 픽셀 로고, 행사 부제 |
| 메인 그래픽 | 38% | 독립된 정면 CRT 및 키보드, 팝업 2개, 작은 파일 아이콘 |
| 날짜/공지 | 15% | 날짜, 다음 공개 예고 |
| 푸터 | 5% | 엔딩 카피 |

핵심 정보 우선순위: 행사명 > 개최일 > 슬로건 > 공개 예고 > 작은 로그/밈. 중앙 대칭을 기본으로 팝업은 비대칭 배치. 여백을 확보하고 CRT는 중앙에 독립된 오브젝트로 둔다. 화면 전체를 CRT 베젤로 감싸지 않는다. 구석에 얇은 프레임, 바닥에 원근 격자, 배경에 미세 도트. 스캔라인은 선택적으로 화면 안에만 약하게 적용한다. 베젤과 화면에는 얼룩이나 랜덤한 밝기 뭉침이 없어야 한다.

## 5. 재사용 규칙
**고정:** 녹색 모노크롬, 커스텀 픽셀 레터링, 모노스페이스 UI, CRT/레트로 OS 모티브, 원근 격자, 정보 위계, 절제된 유머.
**변경 가능:** 행사명/연도, 슬로건, 날짜, 로그, 파일명, 팝업 내용, 중앙 오브젝트, 로딩률, 캔버스 비율. 다른 행사에서는 ILPAK 내부 밈을 무조건 복제하지 말고 그 행사에 맞는 파일명으로 변경한다.
**금지:** 실제 원더리벳 로고, 크롬/보라색/핑크색, 사진(예외: 라인업의 출연자 프로필 사진)이나 실사 3D 모니터, 과도한 글리치, 큰 애니 캐릭터, 불필요한 문구나 가짜 라인업, 글자 깨짐.

## 6. 시리즈 확장
| 버전 | 상태 | 진행률 | 응용 |
|---|---|---:|---|
| TEASER_01 | SYSTEM REBOOT | 70% | 개최/날짜 발표, 잠긴 팝업 |
| TEASER_02 | ARTISTS CONNECTED | 85% | 라인업 공개, 접속 상태 |
| TEASER_03 | SYSTEM READY | 100% | 타임테이블 또는 최종 공지 |

후속 티저의 구체적 행사 정보는 실제 확정값이 있을 때만 추가한다. 이 상태명과 진행률은 시리즈용 디자인 제안이지 실제 시스템 상태가 아니다.

## 7. 1차 티저 확정 카피 (2026)
```text
ILPAK PRESENTS
TEASER_01 // REBOOT
BEYOND THE GROUP CHAT
ILPAK
RE:LIVE
2026
YEAR-END REUNION FESTIVAL
2026.12.27 SUN
MORE INFO COMING SOON
NO GRADUATION FROM ILPAK.
```
CRT:
```text
ILPAK_OS v2026.12
> SYSTEM REBOOT...
> MOUNTING 2026 ARCHIVE...
> BRAINROT.DAT: LOADED
> POLITICAL_FILTER: DISABLED
> SANITY_CHECK: FAILED
RESTORING ANNUAL LORE...
70%
```
아카이브 팝업: `2026_ARCHIVE`, `RAMGAK_ERR.LOG`, `DR_HASSIUM.PHD`, `ROOT_NOMAT.EXE`, `3 FILES // RESTRICTED`.
잠긴 팝업: `LINEUP.EXE`, `[???]`, `ACCESS LOCKED`.
보조 파일: `NCMBAE.DAT`, `dfs.exe`, `JEUNGKAL.SYS`, `XX_MIN_LATER.LOL`, `CHIIKAWA.BMP`, `OSHI_LIST.JSON`, `GRADUATION_DENIED.LOG`. 기존 STELLIVE.M3U와 PROJECT_I.M3U는 사용하지 않는다. 치이카와는 소형 숨은 픽셀 아트로 처리한다.

## 8. 파일 활용법
- `reference_latest.png`: 얼룩 수정 이후의 최신 포스터 원본. 원본 이미지 생성 결과를 그대로 보존했으며 실제 픽셀 크기는 1122×1402이다.
- `ILPAK_template.svg`: 확정 카피와 구도를 기준으로 새로 그린 편집용 벡터 템플릿(1080×1350). 원본 이미지에서 레이어를 그대로 추출한 것은 아니다. 날짜 마침표 및 파일명 표기를 확정안에 맞췄다. Figma 또는 Illustrator/Inkscape에서 가져오거나 열어 사용할 수 있다. 프로그램에 따라 그룹과 텍스트의 가져오기 방식이 다를 수 있다.
- `template_preview.png`: SVG 재구성본 렌더링 확인용.
- `assets/`: 로고, 빈 CRT, 터미널 오버레이, 두 팝업, 배경, 파일 아이콘, 커서, 소형 캐릭터 자리표시자 SVG. 빈 CRT와 터미널 오버레이는 동일한 600×450 좌표계로 정렬하면 겹쳐진다. 캐릭터는 실제 치이카와 원화 추출이 아닌 일반 픽셀 자리표시자이므로 필요 시 교체한다.
- `Reusable_Prompt.txt`: 다른 ChatGPT 대화나 이미지 제작 도구에서 그대로 사용할 수 있는 스타일 프롬프트. 대괄호 항목을 새 프로젝트 정보로 채운다.

## 9. 검수
행사명 및 날짜 철자, 영어 전용, 로그와 파일명, 로딩률, 휴대폰에서 제목/날짜 가독성, 캐릭터 크기, 모니터 얼룩 및 왜곡, 여백과 색상 통일을 확인한다. 이미지 생성 결과의 작은 텍스트는 오타가 생길 수 있어 중요 문구는 SVG/디자인 툴에서 직접 조판하는 방식을 권장한다.
