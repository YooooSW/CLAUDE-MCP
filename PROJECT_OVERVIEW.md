# Home My — 프로젝트 전체 정리

> 지금까지 만든 것 · 만들고 있는 것 · 결정한 것을 한 문서로 본다.
> 새 협업자/LLM 세션에 던질 때 이 문서 하나로 99% 컨텍스트 복원 가능.

---

## 1. 한 줄 요약

> **Home My는 IoT 사이트가 아니라, IoT까지 다루는 인테리어 사이트다.**
> 인테리어를 본진으로 삼아 콘텐츠로 차별화하고, IoT는 도구 챕터로 자연스럽게 흡수한다.

원래는 "IoT 콘텐츠 사이트 → 스마트홈 제어 앱" 깔때기였음. 시니컬한 인테리어 라이프스타일 글 4편이 들어오면서 사이트 정체성이 두 갈래로 쪼개졌고, 트래픽·차별점 확보 가능성이 더 높은 **인테리어 본진**으로 방향 전환. 자세한 전환 이유는 `interior/Direction.md`.

---

## 2. 사이트 구조 — 현재 작동하는 라우트

| 경로 | 역할 | 정적/동적 | 상태 |
|---|---|---|---|
| `/` | 홈 (Hero + 카테고리 + 추천글 + 최근글 + 뉴스레터) | static | ✅ |
| `/interior` | 인테리어 카테고리 (메인) | SSG | ✅ |
| `/basics` | IoT 기초 | SSG | ✅ |
| `/guides` | 가이드 | SSG | ✅ |
| `/reviews` | 기기 리뷰 | SSG | ✅ |
| `/[category]/[slug]` | 글 상세 11편 | SSG | ✅ |
| `/editor` | 정밀 배치툴 (카탈로그 기반) | static | ✅ |
| `/editor/quick` | 빠른 배치툴 (드래그 박스) — **헤더 진입 기본** | static | ✅ |
| `/editor/3d` | 3D 프로토타입 (Three.js) | static | ⚠️ 가구 이동 검증 필요 |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | SEO | auto | ✅ |

**총 정적 페이지**: 25개. TypeScript·`next build` 통과.

---

## 3. 콘텐츠 — 글 11편

### 카테고리 재편 (완료)

| slug | title | tagline | 비중 |
|---|---|---|---|
| `interior` | 인테리어 | 공간을 읽는 법. | **메인** (6편) |
| `basics` | IoT 기초 | 스마트홈, 처음부터. | 3편 |
| `guides` | 가이드 | 단계별 실전. | 1편 |
| `reviews` | 기기 리뷰 | 직접 써본 것만. | 1편 |

### 글 목록

**interior (6편) — 메인**
- `minimalism-critique` — 비싸게 비워둔 방 (미니멀리즘 비판)
- `maximalism-critique` — 맥시멀리즘은 미니멀의 반작용일 뿐인가
- `circulation-basics` — 방의 첫 번째는 가구가 아니라 동선이다
- `low-ceiling-basics` — 천장이 낮은 집에서 사는 법
- `lighting-mood-guide` — 인테리어 스타일별 조명 색온도 가이드
- `living-room-setup` — 거실 스마트홈 구성 추천 — 첫 30만 원

**basics (3편)**
- `what-is-iot` — IoT란 무엇인가
- `matter-protocol` — Matter 프로토콜이란?
- `smart-home-vs-hubs` — Apple Home vs Google Home vs SmartThings

**reviews (1편)** — `philips-hue-vs-yeelight`
**guides (1편)** — `matter-pairing`

### 글 본문 구조 (인테리어 글 공통)

1. 시니컬한 서론 (환상 깨기)
2. 본론 3~4 섹션 (수치·표 포함)
3. blockquote (한 줄 명제)
4. 결론 + 점검 체크리스트
5. **"IoT 한 줄 제안"** — 광고 같지 않게 IoT 카테고리로 자연 회유

이 구조 덕분에 인테리어 글이 IoT 글로 가는 다리 역할.

---

## 4. 기술 스택

### 프론트엔드
```
next             16.2.7  (App Router, Turbopack)
react            19.2.4
react-dom        19.2.4
tailwindcss      ^4      (v4 @theme inline)
typescript       ^5
```

### 폰트
- **Pretendard** (CDN, 한국어 본문)
- next/font는 layout.tsx 변경으로 제거됨. D안 시안 그대로 Pretendard 단일 사용.

### 배치툴 (에디터)
```
konva            ^10.3.0   ← 2D 캔버스 (정밀/빠른 모드)
react-konva      ^19.2.5
zustand          ^5.0.14   ← 상태관리
three            ^0.184.0  ← 3D 프로토타입
@react-three/fiber  ^9.6.1
@react-three/drei   ^10.7.7
```

### 백엔드 / 서비스
- **Buttondown** — 뉴스레터 (Server Action + `BUTTONDOWN_API_KEY`, honeypot 스팸 방어)
- **Vercel** — 호스팅 예정 (아직 미배포)

### SEO
- `sitemap.ts` / `robots.ts` 자동 생성
- 사이트 OG + 글별 동적 OG (1200×630, next/og)

---

## 5. 코드 구조

```
home-my/src/
├── app/
│   ├── [category]/
│   │   ├── [slug]/
│   │   │   ├── page.tsx               # 글 상세
│   │   │   └── opengraph-image.tsx
│   │   └── page.tsx                   # 카테고리 인덱스
│   ├── actions/subscribe.ts            # 뉴스레터 Server Action
│   ├── editor/
│   │   ├── page.tsx                    # /editor — 정밀 모드
│   │   ├── quick/page.tsx              # /editor/quick — 빠른 모드
│   │   └── 3d/page.tsx                 # /editor/3d — 3D 프로토
│   ├── layout.tsx                      # Pretendard + sheet 액자
│   ├── page.tsx                        # 홈
│   ├── globals.css                     # D안 디자인 토큰 + .body 본문 스타일
│   ├── opengraph-image.tsx             # 사이트 기본 OG
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── site-header.tsx                 # 도면 헤더 + 모바일 햄버거
│   ├── site-footer.tsx                 # HOME MY · © 2026
│   ├── newsletter-form.tsx             # Buttondown 폼
│   ├── post-body.tsx                   # 마크다운 렌더 (표/체크리스트/blockquote/lead)
│   └── category-square.tsx             # 카테고리 4분할 패턴 아이콘
├── editor/
│   ├── types.ts                        # Room/Opening/FurnitureItem/FloorPlan
│   ├── store.ts                        # 정밀 모드 Zustand
│   ├── EditorShell.tsx                 # 정밀 모드 레이아웃
│   ├── canvas/Canvas2DView.tsx         # Konva 렌더러
│   ├── panels/
│   │   ├── RoomSetupForm.tsx
│   │   ├── FurniturePanel.tsx
│   │   ├── PropertyPanel.tsx
│   │   └── OpeningPanel.tsx
│   ├── lib/
│   │   ├── geometry.ts                 # pointInPolygon, SAT, getCorners
│   │   ├── snapping.ts                 # 50mm 그리드 + 벽 스냅
│   │   ├── catalog.ts                  # 가구 시드 8종
│   │   └── persistence.ts              # localStorage + JSON
│   ├── quick/
│   │   ├── store.ts                    # 빠른 모드 별도 store
│   │   ├── QuickShell.tsx
│   │   ├── QuickRoomForm.tsx
│   │   └── QuickCanvas.tsx             # 드래그로 박스 생성
│   └── three/
│       ├── store.ts                    # 3D store
│       ├── Shell3D.tsx
│       └── Scene3D.tsx                 # r3f + TransformControls
└── lib/
    ├── content.ts                      # 카테고리 + 글 메타데이터
    ├── posts/                          # 글 본문 11개 (slug.ts) + index.ts
    └── site.ts                         # siteConfig
```

---

## 6. 디자인 — D안 (도면 컨셉)

자세한 토큰·컴포넌트는 `DESIGN_SYSTEM.md`. 요약만:

- **팔레트**: 미색 종이 `#f7f5ef` + 잉크 `#24221c` + 올리브 액센트 `#5a6e3a`
- **배경**: 1px 그리드 (46×46px)
- **외곽**: 사이트 전체를 둘러싸는 sheet 액자 + 4개 코너 마커
- **헤더**: HOME MY 워터마크 + Sheet 번호(A—01) + Subject 블록
- **본문**: max-width 680px, line-height 1.9, word-break keep-all
- **카테고리 4분할**: 각각 다른 도면 패턴(■ / 사선 / 가로선 / 올리브 점)

---

## 7. 배치툴 — 세 가지 모드

자세한 명세는 `EDITOR_SPEC.md`. 요약만:

| 모드 | 경로 | 입력 방식 | 사용 시점 |
|---|---|---|---|
| **빠른** | `/editor/quick` | 드래그로 박스 그리기 → 라벨 | 처음 진입한 사용자, 모바일 |
| **정밀** | `/editor` | 카탈로그 8종 → 숫자 입력 | "내 침대 1500×2000mm 정확히 재현" |
| **3D 프로토** | `/editor/3d` | 카탈로그 → 3D 박스 + 카메라 회전 | 입체감 시연 |

세 모드는 **별도 store**. 데이터 공유 없음 (1주 프로토 한계).

---

## 8. BM (수익화) — 미결정

현재 정답 없음. 5가지 옵션 평가됨:

| 방향 | 사이트 톤과 충돌 | 수익 잠재력 | 권장도 |
|---|---|---|---|
| A. 측정 도구 어필리에이트 (줄자·레이저 거리계) | 충돌 없음 | 작음 | 중 |
| B. "월간 한 가구" 큐레이션 + 어필리에이트 | 약함 | 보통 | **권장** (중기) |
| C. 측정·실측 서비스 (출장 평면도 작성) | 충돌 없음 | 큼 | **권장** (장기) |
| D. PDF 가이드 / 평면도 템플릿 판매 | 없음 | 작지만 안정 | **권장** (단기) |
| E. 후원/멤버십 | 없음 | 매우 작음 (한국 시장) | 보조 |

**절대 안 함**: 무차별 어필리에이트(쿠팡), 자체 가구 판매, 배치툴 유료화.

**단기 → 중기 → 장기 권장 순서**: D + E → B + A → C.

---

## 9. 로드맵

| Phase | 내용 | 상태 |
|---|---|---|
| 1 | 사이트 콘텐츠 11편 + 카테고리 재편 + D안 디자인 적용 | ✅ 완료 |
| 2 | 배치툴 3종 (정밀/빠른/3D 프로토) | ✅ 완료 (3D 검증 중) |
| 3 | 인테리어 글 5~10편 추가, GitHub + Vercel 배포, 도메인 연결 | 대기 |
| 4 | PDF 가이드 vol.1 발간, 뉴스레터 100명 | 대기 |
| 5 | (선택) 측정 서비스 시작 또는 Tier 2 3D 본격 작업 | 대기 |

> 원래 명세에 있던 "스마트홈 제어 앱" Phase는 **사이트의 종착점이 아니라 한 갈래**로 격하됨.

---

## 10. 미해결 / 진행 중

### 즉시 처리 필요
- 3D 프로토타입(`/editor/3d`)에서 TransformControls 동작 — "가구가 안 움직인다" 보고 → ref 기반으로 리팩토링했으나 사용자 측 재검증 필요

### 결정 보류
- BM 첫 발 (D? E? 또는 둘 다?)
- Tier 2 3D 진행 여부 (4~8주 소요, 콘텐츠 작업 정체 위험)
- 도메인 (homemy.kr 가정)

### 작업 안 한 것
- 정밀 모드의 DimensionOverlay (명세 §6.4 — 가구–벽 4방향 간격 표시 미구현)
- 정밀 모드의 L자형 오목 코너 검증 (수동 확인 필요)
- 모바일 햄버거 메뉴 외 모바일 본격 대응 (배치툴 모바일 UX는 미흡)
- 실제 커버 이미지 (현재 모든 글이 imgslot placeholder)

---

## 11. 환경 — 알아둘 것

- 작업 위치: `/Users/datamaker_yooseungwan/Desktop/claude mcp/home-my/`
- `home-my/CLAUDE.md` → `AGENTS.md` 포워딩. AGENTS.md 한 줄: **"이 Next.js는 네가 아는 Next.js가 아니다. 코드 짤 때 `node_modules/next/dist/docs/`의 가이드를 먼저 읽어라."**
- Next.js 16 breaking change: `params`가 `Promise`. `PageProps<"/[category]">` 헬퍼 사용.
- dev 서버는 `./node_modules/.bin/next dev`로 직접 호출 (PORT=3001로 띄워온 이력 있음)
- 배포된 곳 없음. 모든 게 로컬.
