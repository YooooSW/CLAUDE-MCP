# 인테리어 가구 배치 툴 — 기능 명세 & 아키텍처

> React/Next.js 기반, 2D 수동 배치 + AI 자동 추천 + (추후) 3D 뷰
> 작성 기준: 단계별 독립 출시 가능 구조

---

## 0. 이 문서를 읽는 법

이 문서는 "최종 비전 나열"이 아니라 **무엇을 먼저 만들고, 무엇을 안 만들지, 어느 단계에서 멈춰도 출시 가능한지**를 정의한다. 핵심 설계 결정 두 가지:

1. **모든 좌표는 mm 단위로 저장**, 화면 픽셀은 렌더링 시점에만 변환한다.
2. **State Layer는 렌더러(2D/3D)를 모른다.** 같은 데이터로 2D도 3D도 그린다.

이 두 원칙이 흔들리면 P3(3D) 추가 시 전면 재작성하게 된다.

---

## 1. 범위 정의 (Scope)

이 프로젝트는 4개 기능이 아니라 **3개의 독립 출시 단계**다.

| Phase | 내용 | 단독 출시 | 예상 기간 |
|---|---|---|---|
| **P1** | 2D 평면 에디터 (방 생성 + 가구 수동 배치 + 치수 표시) | 가능 | 2~4주 |
| **P2** | AI 자동 배치 추천 (P1 위에 버튼 추가) | P1 필요 | +2~3주 |
| **P3** | 3D 뷰어 (2D 데이터를 3D로 렌더) | 별도 페이즈 | +1~3개월 |

### 명시적 비범위 (Out of Scope — P1~P2 기준)

- 실시간 협업 / 다중 사용자 동시 편집
- 정밀 건축 도면 (벽 두께, 배관, 전기 배선)
- 현실적 3D 렌더링 / 조명 (P3에서도 "표현" 수준만)
- 가구 쇼핑몰 연동 / 결제
- L자형·비정형 방 (P1은 직사각형만)

---

## 2. 데이터 모델 (가장 중요)

2D/3D, 수동/AI를 **하나의 데이터 모델**로 묶는 것이 설계의 핵심.
모든 좌표는 **밀리미터(mm)**, 원점은 **방 좌상단 (0,0)**.

```typescript
// 단위: 전부 mm. 원점: 방 좌상단(0,0)
interface Room {
  id: string;
  width: number;      // mm (예: 4000)
  depth: number;      // mm (세로, 평면 기준)
  height: number;     // mm (3D용, P1에선 미사용이지만 미리 보유)
  shape: 'rect';      // P1은 직사각형만. L자형은 P2+
}

interface FurnitureItem {
  id: string;
  catalogId: string;  // 카탈로그 가구 참조
  x: number;          // mm, 방 원점 기준 (가구 중심점)
  y: number;          // mm
  rotation: number;   // degree (0/90/180/270 스냅, 자유회전은 옵션)
  width: number;      // mm (회전 전 기본 치수)
  depth: number;      // mm
  height: number;     // mm (3D용)
}

interface FloorPlan {
  id: string;
  room: Room;
  items: FurnitureItem[];
  concept?: string;   // AI 추천용 ("미니멀", "북유럽" 등)
}

// 가구 카탈로그 (배치 가능한 가구 목록)
interface CatalogEntry {
  catalogId: string;
  name: string;       // "퀸 침대", "3인 소파"
  category: string;   // bed / sofa / table / storage ...
  width: number;      // mm 기본 치수
  depth: number;
  height: number;
  icon2d?: string;    // 2D 아이콘/SVG 참조
  model3d?: string;   // P3용 .glb 경로
}
```

**이 설계의 이유**: `FurnitureItem`이 `x, y, rotation, height`를 들고 있으면 같은 데이터로 2D(top-down)도 3D(height 사용)도 렌더 가능. P3에서 데이터 구조를 안 바꿔도 되고, AI도 결국 이 JSON 배열을 생성/수정하는 일이라 인터페이스가 통일된다.

---

## 3. 아키텍처 (레이어 구조)

```
┌─────────────────────────────────────────────┐
│  UI Layer (React/Next.js 컴포넌트)            │
│  - RoomSetupForm  - Toolbar  - FurniturePanel │
│  - DimensionInput - ConceptSelector           │
├─────────────────────────────────────────────┤
│  View Layer (렌더러 — 교체 가능)              │
│  ┌──────────────┐      ┌──────────────┐      │
│  │ Canvas2DView │      │  ThreeDView  │      │
│  │ (Konva.js)   │      │ (Three.js)   │ P3   │
│  └──────────────┘      └──────────────┘      │
├─────────────────────────────────────────────┤
│  State Layer (단일 진실 공급원)               │
│  - Zustand store: FloorPlan 상태              │
│  - 액션: addItem / moveItem / rotateItem ...  │
│  - 충돌감지 · 스냅 · 경계체크 로직            │
├─────────────────────────────────────────────┤
│  Service Layer                                │
│  - AIPlacementService (Claude API 호출) P2    │
│  - PersistenceService (저장 / 불러오기)       │
│  - CatalogService (가구 카탈로그 데이터)      │
└─────────────────────────────────────────────┘
```

**핵심 원칙: State Layer가 렌더러를 모른다.** 2D든 3D든 똑같은 `FloorPlan` store를 구독만 한다. 이 분리를 지켜야 P3에서 3D를 붙일 때 P1 코드를 건드리지 않는다.

---

## 4. 기능 명세 (Phase별)

### P1 — 2D 수동 에디터

| 기능 | 상세 | 우선순위 |
|---|---|---|
| 방 생성 | 가로/세로/높이 입력 → 비율 맞춘 박스 렌더 | Must |
| 가구 배치 | 카탈로그에서 드래그 → 캔버스에 드롭 | Must |
| 이동 / 회전 | 드래그 이동, 90도 스냅 회전 | Must |
| 충돌 · 경계 | 방 밖 이탈 방지, 가구 겹침 경고(빨강) | Must |
| 치수 표시 | 방 크기, 가구–벽 간격 표시 | Should |
| 스냅 | 벽 스냅, 그리드 스냅(50mm) | Should |
| 저장 / 불러오기 | JSON 직렬화 | Must |
| 줌 / 팬 | 캔버스 확대·이동 | Should |

### P2 — AI 자동 배치

| 기능 | 상세 |
|---|---|
| 컨셉 선택 | 미니멀 / 북유럽 / 모던 등 + 자유 텍스트 입력 |
| 자동 배치 | 방 + 가구목록 + 컨셉 → Claude API → 좌표 JSON 반환 → 캔버스 반영 |
| 부분 추천 | "이 가구만 좋은 위치 추천" |
| 결과 검증 | **AI 결과를 P1 충돌/경계 로직으로 재검증** |
| 다중 제안 | 2~3개 배치안 생성 후 사용자 선택 |

> **P2 필수 안전장치**: AI 출력 좌표를 그대로 믿지 말 것. 반드시 State Layer의 경계·충돌 검증을 통과시킨 뒤 렌더한다. LLM은 mm 단위 공간 계산에서 자주 틀린다.

### P3 — 3D 뷰

| 기능 | 상세 |
|---|---|
| 3D 렌더 | 같은 `FloorPlan` 데이터를 Three.js로 렌더 (가구는 박스 또는 .glb) |
| 2D ↔ 3D 토글 | 데이터 변경 없이 뷰만 전환 |
| 카메라 제어 | 회전 / 줌 / 팬 |

> **P3의 진짜 비용은 코드가 아니라 .glb 가구 에셋 확보.** 수백 개 가구 3D 모델을 직접 제작하거나 라이선스 구매해야 하며, 이게 개발 코드보다 비쌀 수 있다. 별도 예산/리서치 항목으로 분리할 것.

---

## 5. 기술 스택

| 영역 | 선택 | 이유 |
|---|---|---|
| 2D 렌더 | **Konva.js** (react-konva) | 객체 변형/드래그/그룹/이벤트가 React 친화적 |
| 상태 관리 | **Zustand** | 가볍고 캔버스 잦은 업데이트에 적합 |
| 3D 렌더 | **Three.js** (react-three-fiber) | P3에서 도입 |
| AI | **Claude API** | 좌표 JSON 생성, "JSON만 반환" 프롬프트로 강제 |
| 저장 | JSON → localStorage → DB | 초기엔 로컬, 이후 백엔드 |
| 프레임워크 | Next.js (기존 스택) | — |

> 대안: Fabric.js도 가능하나, react-konva 통합과 이 용도(객체 변형) 성능에서 Konva가 더 적합.

---

## 6. AI 자동 배치 — 구현 방식 (P2 상세)

핵심: 진짜 공간 추론 AI를 만드는 게 아니라, **구조화된 입력 → JSON 좌표 출력**.

### 입력 (Claude API에 전달)
```json
{
  "room": { "width": 4000, "depth": 3000, "height": 2400 },
  "concept": "북유럽 미니멀",
  "furniture": [
    { "catalogId": "bed-queen", "width": 1500, "depth": 2000 },
    { "catalogId": "desk-1", "width": 1200, "depth": 600 }
  ],
  "rules": "가구는 방 경계 안, 서로 겹치지 않게, 동선 600mm 확보"
}
```

### 출력 (프롬프트로 JSON만 반환 강제)
```json
{
  "placements": [
    { "catalogId": "bed-queen", "x": 1000, "y": 1000, "rotation": 0 },
    { "catalogId": "desk-1", "x": 3200, "y": 500, "rotation": 90 }
  ]
}
```

### 검증 파이프라인 (필수)
```
AI 응답 → JSON 파싱 → 경계 체크 → 충돌 체크 → 통과분만 렌더
                              ↓ 실패 시
                         보정 또는 재요청
```

---

## 7. 권장 진행 순서

1. **데이터 모델 + State Layer 확정** (위 §2, §3) — 모든 것의 기반
2. **P1 캔버스 에디터** — 단독 출시 가능한 최소 제품
3. 사용자 피드백 후 **P2 AI 추천** 추가
4. 수요 검증되면 **P3 3D** 별도 페이즈 (에셋 확보 선행)

> 의사결정 1건: P3(3D)를 처음부터 데이터 구조에 반영할지 여부.
> **권고**: 데이터 모델만 3D 호환(height 필드 포함)으로 잡고, 렌더는 2D부터.
> 이 문서가 그 방식으로 작성됨.