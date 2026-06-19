# Home My — 용어집

> 프로젝트 안에서만 통하는 약어·고유명사·콘셉트. 가나다순.

---

## A · B · C · D 안

`DESIGN_SYSTEM.md` 참조. 디자인 시안 4종.
- **A안** — Editorial Classic (정통 잡지, 세리프 헤딩)
- **B안** — Swiss Grid (산세리프, 강한 그리드, 흑백)
- **C안** — Dark Editorial (다크모드 평론지)
- **D안** — Architectural (도면 컨셉, 미색+잉크+올리브) ← **채택**

---

## ADR (Architecture Decision Record)

`.knowledge/DECISIONS.md`의 각 결정 항목. 한 ADR = 결정 / 배경 / 대안 / 이유 / 영향.

---

## CAT.01~04

홈 화면 카테고리 4분할의 도면 라벨 번호.
- CAT. 01 — INTERIOR (■ 꽉 찬 검정)
- CAT. 02 — BASICS (⩘ 사선)
- CAT. 03 — GUIDES (☰ 가로선)
- CAT. 04 — REVIEWS (□ + 올리브 점)

---

## Direction.md

`interior/Direction.md`. 사이트 정체성 전환을 기록한 문서. 가장 중요한 단일 문서. ADR-001의 근거.

---

## D안 도면 컨셉

`DESIGN_SYSTEM.md`에 정의된 시각 언어.
- 미색 종이 `#f7f5ef`
- 잉크 검정 `#24221c`
- 올리브 액센트 `#5a6e3a`
- 1px 그리드 배경 (46×46px)
- sheet 액자 + 4 코너 마커
- 단일 폰트 Pretendard

---

## FIG. 01

글 안에서 이미지/도면에 붙는 캡션 라벨 (잡지/도면 컨벤션). 예: "FIG. 01 — 거실의 빈 벽".

---

## IoT 한 줄 제안

인테리어 글 끝에 붙는 마지막 짧은 단락. 인테리어 주제를 IoT 카테고리로 자연 연결.
- 광고처럼 보이지 않아야 함
- "스마트 조명을 추가하면..." 같은 자연 제안 톤
- 인테리어 글의 공통 마무리 패턴

예: 미니멀리즘 글 끝 → "색온도 가변 전구 1~2개만으로도 비워둔 공간이 시간대별 다른 방처럼 작동한다."

---

## Konva

2D 캔버스 라이브러리. 정밀(`/editor`)과 빠른(`/editor/quick`) 모드의 렌더러.
- `react-konva`로 React 통합
- Stage / Layer / Group / Rect / Line / Text / Transformer
- SSR off 필수 (`dynamic({ ssr: false })`)

---

## kicker

글 제목 위에 붙는 작은 라벨. 예: "공간을 읽는 법". 카테고리보다 더 좁은 분류.
- `posts.kicker` 필드
- 인테리어 카테고리 안에서 "공간을 읽는 법" / "도구로서의 빛" 등 sub-grouping

---

## L자형 방

ㄱ자 모양 평면도. 한국 아파트에 흔함. 명세 §2의 "폴리곤 6점"으로 표현.
- 우상단 코너가 잘린 형태로 고정 (ADR-004)
- 입력은 W/D + cutW/cutD 4개 슬라이더

---

## mm 단위 / 50mm 스냅

모든 좌표·치수는 mm. 픽셀 변환은 렌더링 시점에만.
- 그리드 50mm
- 벽 스냅 임계값 50mm
- 1m = 1000mm. 한국 아파트 천장고 2.3~2.4m = 2300~2400mm.

---

## point-in-polygon

다각형 안에 점이 들어있는지 검사. 명세 §6.4 경계 검사의 핵심.
- ray-casting 알고리즘 (`lib/geometry.ts`의 `pointInPolygon`)
- 가구 4 꼭짓점이 모두 방 폴리곤 내부여야 유효

---

## SAT (Separating Axis Theorem)

두 회전된 사각형이 겹치는지 검사. 명세 §6.5 충돌 검사.
- `lib/geometry.ts`의 `rectsOverlap`
- 겹치면 빨강 외곽선만, 막진 않음 (의도적 겹침 허용)

---

## Sheet A—01 ~ A—06

도면 컨셉의 시트 번호. 페이지마다 다름.
- A—01: 홈
- A—02: 글 상세
- A—03: 카테고리
- A—04: 정밀 에디터
- A—05: 빠른 에디터
- A—06: 3D 프로토타입

---

## sheet 액자

사이트 전체를 둘러싸는 1px 외곽선 + 4 코너 마커. `globals.css`의 `.sheet` 클래스. "이 사이트는 한 장의 도면 시트"라는 인상.

---

## 시니컬 톤

비웃거나 조롱하지 않으면서 환상을 깨는 글쓰기 방식.
- 좋은 예: "미니멀리즘의 본래 정신과 SNS에서 소비되는 미니멀리즘은 거의 무관하다."
- 나쁜 예: "인스타 미니멀 다 가짜다 ㅋㅋ"
- 자세한 가이드: `CONTENT_GUIDE.md`

---

## 3D 프로토 (Tier 1~4)

`/editor/3d`. 3D 가능성 체감용 프로토. 발전 단계는 4 Tier:
- Tier 0 (현재): 단색 박스 + 그림자 + 카메라 회전
- Tier 1: 입체 가구 도형 + GLTF 모델 일부 (1~2주)
- Tier 2: PBR 재질 + 100개 모델 큐레이션 (4~8주, 오늘의집 "방꾸미기" 수준)
- Tier 3: 자유 카메라 + 사진→3D 스캔 (3~6개월)
- Tier 4: 실물 카탈로그 + 쇼핑몰 ❌ 금지 (BM 충돌)

---

## .knowledge/

운영 문서 폴더. INDEX, INSTRUCTIONS, CHANGELOG, DECISIONS, GLOSSARY, CONTENT_GUIDE.
- 최상위 4개 정적 문서와 분리
- 자주 갱신되는 흐름 기록

---

## 정밀 / 빠른 / 3D 모드

배치툴 3종.
- **정밀** `/editor` — 카탈로그 8종 + 숫자 입력
- **빠른** `/editor/quick` — 드래그로 박스 그리기 ← 헤더 진입 기본
- **3D** `/editor/3d` — Three.js 프로토

자세한 비교: `EDITOR_SPEC.md`

---

## TransformControls vs Transformer

다른 두 라이브러리의 비슷한 컴포넌트. 헷갈리지 말 것.
- **TransformControls** — drei (Three.js용). `/editor/3d`에서 사용.
- **Transformer** — Konva. `/editor/quick`에서 사용.
- 정밀 모드(`/editor`)는 둘 다 안 씀 (자체 드래그/회전 로직).

---

## word-break: keep-all

한국어 단어 단위 줄바꿈 CSS. 모든 long-form 본문에 필수 적용.
- 없으면 한글이 글자 단위로 잘림
- D안 시안이 일관되게 적용. 본문·excerpt·title 모두.

---

## 협찬 0

카테고리 페이지 통계 블록의 한 항목. "이 사이트는 협찬받지 않는다"는 선언.
- 사이트 톤(시니컬·환상 깨기)의 시그널
- BM 결정 시 어필리에이트 도입하면 이 라벨 변경 필요 (정직성)
