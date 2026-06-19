# Home My — 배치툴 (Editor) 3종 명세

> 세 가지 모드가 공존한다. 각각 다른 사용자 시점·복잡도·목적을 가짐.
> 원본 명세: `home-my/인테리어배치툴빌드명세.md` (정밀 모드용 Claude CLI 사양)
> 모든 코드: `home-my/src/editor/`

---

## 0. 세 모드 비교

| 항목 | 빠른 `/editor/quick` | 정밀 `/editor` | 3D 프로토 `/editor/3d` |
|---|---|---|---|
| **입력 방식** | 캔버스에 드래그로 박스 그리기 | 카탈로그 8종 → 숫자 입력 | 카탈로그 → 3D 박스 |
| **렌더러** | Konva 2D (위에서 보기) | Konva 2D (위에서 보기) | Three.js (자유 카메라) |
| **시야** | 위 | 위 | 자유 회전 |
| **카탈로그** | 없음 | 8종 | 8종 |
| **충돌·스냅** | 50mm 그리드 | 50mm 그리드 + 벽 스냅 + 충돌·문 막음 검사 | 경계 클램프만 |
| **저장** | PNG 캡처 | localStorage + JSON | 없음 (프로토) |
| **헤더 진입 기본** | ✅ "배치 툴" 클릭 시 | 보조 | 보조 |
| **상태** | ✅ | ✅ | ⚠️ TransformControls 검증 필요 |

---

## 1. 빠른 모드 (`/editor/quick`)

### 컨셉
"카탈로그 없이 그냥 박스 그리기" — 사용자가 캔버스에 직접 마우스로 박스를 그리고 라벨만 붙임. 오늘의집 같은 비주얼은 포기하고 **입력 부담을 최소화**한 모드.

### 2단계 stepper

#### Step 1 — 방 만들기 (`QuickRoomForm`)
- 직사각형 (W × D) 또는 L자형 (W, D, 잘린 cutW, cutD)
- 50mm 단위 입력

#### Step 2 — 박스 그리기 (`QuickCanvas`)
- 빈 캔버스에서 **마우스 드래그** → 시작점→끝점으로 사각형 생성
- 드래그 중 실시간 `W × D mm` 표시
- 50mm 그리드 스냅
- **드롭하는 순간 라벨 input 자동 활성화** (인라인 오버레이) → 이름 치고 Enter
- 최소 박스: 100×100mm

### 조작
| 동작 | 방법 |
|---|---|
| 박스 생성 | 빈 곳 드래그 |
| 선택 | 박스 클릭 |
| 이동 | 박스 드래그 |
| 리사이즈 | 선택된 박스의 8핸들 (drei TransformControls 아님 — Konva Transformer) |
| 회전 | `R` 키 또는 Transformer 회전 핸들 |
| 라벨 수정 | 박스 더블클릭 |
| 삭제 | Delete 키 또는 우측 패널 버튼 |
| PNG 저장 | 툴바 "PNG로 저장" — stage.toDataURL({ pixelRatio: 2 }) |

### 우측 패널
- 그린 박스 목록 (라벨 + W×D)
- 클릭 → 캔버스에서 하이라이트
- 단축키 안내 카드

### 파일 위치
```
src/editor/quick/
├── store.ts             # 별도 Zustand store (정밀 모드와 분리)
├── QuickShell.tsx       # 레이아웃 + 툴바
├── QuickRoomForm.tsx    # Step 1
└── QuickCanvas.tsx      # Step 2 — Konva 드로잉
```

---

## 2. 정밀 모드 (`/editor`)

### 컨셉
원본 명세 `home-my/인테리어배치툴빌드명세.md` 그대로 구현.
"내 침대 정확히 1500×2000mm로 재현" 같은 정확성을 원하는 사용자용.

### 데이터 모델

```ts
interface Room {
  id: string;
  vertices: { x: number; y: number }[];   // 직사각형 4점 / L자 6점
  height: number;
}

interface Opening {            // 문 / 창문
  id: string;
  type: 'door' | 'window';
  wallIndex: number;           // 어느 벽 (vertices[i] → vertices[i+1])
  offset: number;              // 벽 시작점에서 mm
  width: number;
  swing?: 'in' | 'out' | 'none';
}

interface FurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  x: number; y: number;        // 중심점 mm
  rotation: number;            // degree
  width: number; depth: number; height: number;
}

interface FloorPlan {
  id: string;
  name: string;
  room: Room;
  openings: Opening[];
  items: FurnitureItem[];
  updatedAt: string;
}
```

**핵심 결정**: 방을 W/D 두 숫자가 아니라 **폴리곤(vertices)**으로 표현. → 경계 검사가 사각형 비교 → **점-다각형 포함 검사**로 바뀜. L자형이 자연스럽게 지원됨.

### 동작 규칙 (§6 — 원본 명세 그대로)

#### 6.1 좌표·렌더 변환
- 저장은 mm. 화면 표시 = `scale = 캔버스폭(px) / 방바운딩폭(mm)`.

#### 6.2 그리드 스냅
- 50mm. 토글 가능.
- 드래그 종료 시 가구 중심을 가장 가까운 50mm 격자로 반올림.

#### 6.3 벽 스냅
- 가구 외곽(회전 반영)이 벽에서 **50mm 이내**면 벽에 붙임(간격 0).
- 벽 스냅이 그리드 스냅보다 **우선**.

#### 6.4 경계 검사 (L자형 핵심)
- 가구 4 꼭짓점이 모두 방 폴리곤 내부(point-in-polygon)여야 유효.
- **사용자 결정**: 경계 이탈 시 **마지막 유효 위치로 자동 복원** (다른 옵션: 빨강 경고만 + 그 자리 유지 — 거절됨).

#### 6.5 충돌 검사
- SAT 또는 축정렬 근사로 두 회전 사각형 겹침 검사.
- 겹치면 두 객체 모두 빨강 외곽선 + "겹침" 경고.
- **겹침을 막지는 않음** — 의도적 겹침 허용.

#### 6.6 회전
- **사용자 결정**: 90도 스냅 + Shift 누르면 15도 단위 (명세 기본값).

#### 6.7 문 막음 검사
- 문 스윙 영역(폭 × 폭 1/4원 근사)에 가구 꼭짓점 침범 시 "문 막힘" 경고.

#### 6.8 선택·삭제
- 클릭 선택, Delete 키 삭제, 빈 곳 클릭 시 선택 해제.
- 다중 선택은 미구현 (단일 선택만).

### 카탈로그 (8종, mm)

| name | category | W×D×H |
|---|---|---|
| 싱글 침대 | bed | 1000×2000×500 |
| 퀸 침대 | bed | 1500×2000×500 |
| 3인 소파 | sofa | 2000×900×800 |
| 책상 | desk | 1200×600×750 |
| 의자 | chair | 450×450×900 |
| 옷장 | storage | 1200×600×2000 |
| 식탁(4인) | table | 1200×800×750 |
| 책장 | storage | 800×300×1800 |

사용자는 추가 후 PropertyPanel에서 W/D/H를 실제 치수로 덮어쓸 수 있음 — **"자기 방 재현"의 핵심**.

### L자형 입력 (사용자 결정)
- **프리셋 L자 + 슬라이더 4개** (전체 가로/세로 + 잘린 코너 가로/세로)
- 거절된 옵션: 6점 좌표 직접 입력

### 화면 구조
```
┌─ 툴바 (Sheet A—04 + 방 치수 + 빠른모드/3D 링크 + 그리드토글/저장/JSON/불러오기)
├─ 좌측 패널 (260px)
│   ├ RoomSetupForm   (직사각형/L자 + 치수 + 적용)
│   ├ FurniturePanel  (카탈로그 8종 — 클릭 시 방 중앙에 추가)
│   └ OpeningPanel    (문/창 — 벽번호 + offset + width + swing)
├─ 중앙 캔버스 (Konva Stage)
│   ├ 그리드 배경 (50mm)
│   ├ 방 폴리곤 (RoomShape)
│   ├ 가구 (FurnitureNode — 드래그/회전/선택 핸들)
│   └ 문/창 (OpeningNode — 창은 파란선, 문은 점선 + 스윙 1/4원)
└─ 우측 패널 (260px) — PropertyPanel
    └ 선택 객체의 이름·X·Y·W·D·H·회전 숫자 직접 입력
```

### 검증 결과 (§8 수용 기준)
- ✅ 직사각형/L자 폴리곤 렌더
- ✅ 카탈로그 드래그 → 드롭 시 방 안 생성
- ✅ PropertyPanel에서 W/D/H 즉시 반영
- ✅ 벽 50mm 이내 → 벽 스냅
- ✅ 방 밖 이동 → 마지막 유효 위치 복원
- ✅ 겹침 → 빨강 외곽선
- ✅ 문 스윙 영역에 가구 → "문 막힘" 경고
- ✅ JSON 저장/불러오기
- ⚠️ L자형 오목 코너 바깥 경계 검사 — 정상이지만 수동 검증 권장
- ❌ DimensionOverlay (가구–벽 4방향 간격 표시) — **미구현**

### 파일 위치
```
src/editor/
├── types.ts                       # Room/Opening/FurnitureItem/FloorPlan
├── store.ts                       # Zustand + 액션
├── EditorShell.tsx                # 레이아웃
├── canvas/Canvas2DView.tsx        # Konva Stage + RoomShape + FurnitureNode + OpeningNode
├── panels/
│   ├── RoomSetupForm.tsx
│   ├── FurniturePanel.tsx
│   ├── PropertyPanel.tsx
│   └── OpeningPanel.tsx
└── lib/
    ├── geometry.ts                # pointInPolygon, getCorners, SAT rectsOverlap, doorBlockedBy
    ├── snapping.ts                # snapToGrid, applyWallSnap, snapRotation
    ├── catalog.ts                 # 8종 시드
    └── persistence.ts             # localStorage + JSON download/load
```

---

## 3. 3D 프로토타입 (`/editor/3d`)

### 컨셉
1주짜리 Three.js 학습용 프로토. 진짜 BM이 아닌 **체감용**.
"3D를 본격 도입할 만한지 판단" 목적으로 만듦.

### 한계 (의식적 단순화)
- 직사각형 방만 지원 (L자 X)
- 가구는 카테고리별 단색 박스 (텍스처/실물 모델 X)
- 충돌·겹침 검사 없음
- 2D plan 데이터와 공유 안 됨 (별도 store)
- 저장 기능 없음

### 데이터 모델 (단순화)

```ts
interface Room3D {
  width: number;   // mm
  depth: number;
  height: number;
}

interface Furniture3D {
  id: string;
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  x: number; z: number;        // 바닥 평면 mm (y는 자동 = height/2)
  width: number; depth: number; height: number;
  rotationY: number;           // Y축 회전, degree
  color: string;
}
```

단위 변환: 저장은 mm, three에 넘길 땐 `* 0.001`로 m.

### 카메라
- `OrbitControls` (drei)
- 초기 위치: 방 대각선에서 비스듬히 내려다보는 시점
- `maxPolarAngle: π/2 - 0.02` — 바닥 아래로 못 가게

### 조작
| 동작 | 방법 |
|---|---|
| 카메라 회전 | 좌클릭 드래그 |
| 줌 | 휠 |
| 팬 | 우클릭 드래그 |
| 가구 추가 | 좌측 카탈로그 클릭 → 방 중앙 |
| 가구 선택 | 박스 클릭 (emissive 초록빛) |
| 이동 | 선택 후 빨강/파랑 화살표 드래그 (G 모드) |
| 회전 | 선택 후 호 핸들 (R 모드) |
| 모드 토글 | 툴바 또는 G/R 키 |
| 삭제 | Delete 키 또는 우측 패널 |
| 속성 수정 | 우측 PropertyPanel — X/Z/W/D/H/회전/색상 숫자 |

### 핵심 기술 결정

#### TransformControls 안정화 (사용자 보고: "가구가 안 움직임" 해결 시도)
- 가구 group의 실제 `Object3D`를 `useState`에 보관 → TransformControls의 `object` prop으로 전달
- 선택된 동안에는 store → ref 동기화 스킵 (race 방지)
- TransformControls의 onMouseDown/Up에서 `OrbitControls.enabled` 토글 → 카메라 회전과 충돌 방지

### 조명
- `ambientLight` 0.55
- `directionalLight` 1.2 + castShadow + shadow-mapSize 2048×2048

### 파일 위치
```
src/editor/three/
├── store.ts          # Zustand
├── Shell3D.tsx       # 레이아웃 + 패널 + 툴바
└── Scene3D.tsx       # Canvas + 방·바닥·벽·조명·OrbitControls + Furniture3D + TransformControls
```

### 3D 다음 단계 (Tier 1~3)

명세에서 평가한 3D 발전 단계:

| Tier | 내용 | 작업량 | 결과 |
|---|---|---|---|
| **현재 (프로토)** | 단색 박스 + 카메라 회전 + 그림자 | 1일 (완료) | "그럴듯한 3D" 입증 |
| **Tier 1** | 입체 가구 도형 (침대=매트+베개), GLTF 모델 5~10개, L자 방 | 1~2주 | 카카오톡 공유용 |
| **Tier 2** | Sketchfab/Poly Haven에서 100개 큐레이션, PBR 재질 | 4~8주 | 오늘의집 "방꾸미기" 수준 |
| **Tier 3** | 자유 카메라 + 진짜 3D 모델 + 사진→3D 스캔 | 3~6개월 | IKEA Place 수준 |

**현재 정책**: 콘텐츠 본진 정체를 막기 위해 **Tier 1 보류**. 트래픽 안정 후 재검토.

---

## 4. 세 모드를 다 둔 이유

- **빠른** — 처음 진입한 사용자의 인지 부담 최소화. "이 사이트 뭐하는 곳이야"라는 질문에 60초 안에 답할 수 있는 인터랙션.
- **정밀** — "공간을 읽는 법" 콘텐츠를 진지하게 받아들인 사용자가 자기 방을 mm 단위로 재현. 글의 결말("당신 방을 직접 그려보기")의 도착점.
- **3D** — 미래 검토용. 동시에 "이 사이트는 도구도 진지하게 본다"는 신호.

세 모드는 **상호 링크**된다 (각 툴바에 다른 모드로 가는 버튼).

---

## 5. BM과의 관계

배치툴 자체는 **BM이 아니다**. (자세한 BM 평가는 `PROJECT_OVERVIEW.md` § 8)

배치툴의 역할:
- 콘텐츠 → 행동 다리. 글을 읽고 끝나지 않고 자기 방을 만져보게 함.
- 멤버십·후원 전환율 상승 (체류 시간 ↑).
- "광고 없는 도구" 시그널.

→ **배치툴 유료화는 안 한다.** 본진(콘텐츠)이 아니기 때문.

---

## 6. 결정 보류 / 미해결

- 3D `/editor/3d`에서 TransformControls 드래그 실제 동작 — 사용자 측 재검증 필요
- DimensionOverlay 미구현 — 정밀 모드 §6에 명시되어 있으나 작업 안 함
- 정밀 모드의 모바일 UX — 256px×260px 양쪽 패널이 모바일에서 너무 크다. 모바일 전용 레이아웃 미작업.
- 빠른 모드와 정밀 모드 데이터 공유 — 현재 별도 store. 한쪽에서 만든 평면도가 다른 쪽에 안 옴.
- 3D 본격 진행 여부 — Tier 1 이상 가려면 콘텐츠 작업이 정체됨. 트래픽 도달 전엔 보류.
