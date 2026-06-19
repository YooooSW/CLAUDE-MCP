# Home My — 작업 인덱스

> `/Users/datamaker_yooseungwan/Desktop/claude mcp/` 폴더 안의 모든 작업물을 한눈에 보기 위한 문서.
> 새 LLM 세션을 시작할 때 이 파일 + `PROJECT_OVERVIEW.md` 두 개만 던지면 전체 컨텍스트가 재구성된다.

---

## 폴더 지도

```
claude mcp/
├── README.md                ← 지금 보는 파일. 전체 인덱스.
├── PROJECT_OVERVIEW.md      ← 프로젝트 전체 상태 · 무엇이 만들어졌는가
├── DESIGN_SYSTEM.md         ← 디자인 핵심 방향 (D안 — 도면 컨셉)
├── EDITOR_SPEC.md           ← 배치툴 3종 명세 (정밀/빠른/3D)
│
├── home-my/                 ← Next.js 사이트 본진 (실제 코드)
│   ├── src/
│   │   ├── app/             ← App Router 라우트
│   │   ├── components/      ← 공용 컴포넌트 (헤더/풋터/뉴스레터/포스트본문)
│   │   ├── lib/             ← 카테고리·글 메타데이터 + 글 본문
│   │   └── editor/          ← 배치툴 (정밀 + quick + 3d)
│   ├── 인테리어배치툴빌드명세.md   ← 정밀 모드 원본 명세 (Claude CLI용)
│   └── dashboard_test/      ← D안 디자인 시안 HTML (이식 완료)
│
├── interior/                ← 인테리어 글 원고 + 사양 문서
│   ├── Direction.md             ← 사이트 방향성 정리 (가장 중요)
│   ├── Project_Spec.md          ← 초기 12섹션 프로젝트 사양
│   ├── 01_미니멀리즘_비판.md     ← 글 원고 (Next.js 통합 완료)
│   ├── 02_맥시멀리즘_비판.md     ← 글 원고 (통합 완료)
│   ├── 03_동선_기본기.md         ← 글 원고 (통합 완료)
│   ├── 04_낮은천장_기본기.md     ← 글 원고 (통합 완료)
│   └── Prompt.md                ← LLM 프롬프트 작업 메모
│
├── design_interior/         ← (비어있음)
└── document/                ← Python 문서 검색 유틸 (별도 프로젝트)
```

---

## 한 줄 정체성

> **공간을 다루는 사람을 위한 한국어 가이드. 인테리어가 본진, IoT는 그중 도구 하나.**

자세한 내용은 `interior/Direction.md`.

---

## 빠른 시작

**개발 서버**
```bash
cd home-my
npm run dev    # http://localhost:3000
```

**현재 라우트**
- `/` — 홈 (Hero + 카테고리 4분할 + 추천글 + 최근글 + 뉴스레터)
- `/interior` — 인테리어 카테고리 (메인)
- `/basics` `/guides` `/reviews` — 보조 카테고리
- `/[category]/[slug]` — 글 상세
- `/editor` — 정밀 배치툴 (카탈로그 기반)
- `/editor/quick` — 빠른 배치툴 (드래그로 박스 그리기) ← **헤더 진입 기본값**
- `/editor/3d` — 3D 프로토타입 (Three.js)

**총 정적 페이지 25개**.

---

## 핵심 문서 5종 우선순위

세션 시작 시 읽을 순서:

1. **`PROJECT_OVERVIEW.md`** — 전체 작업물 총정리. 무엇이 완료되었고 무엇이 남았는가.
2. **`interior/Direction.md`** — 사이트 정체성 재정의 (IoT 사이트 → 인테리어 사이트).
3. **`DESIGN_SYSTEM.md`** — D안 도면 컨셉 디자인 토큰·컴포넌트.
4. **`EDITOR_SPEC.md`** — 배치툴 3종(정밀/빠른/3D) 명세.
5. **`home-my/인테리어배치툴빌드명세.md`** — 정밀 모드 원본 사양 (CLI 구현용).

---

## 미해결 / 진행 중

- 3D 프로토타입에서 TransformControls로 가구 이동 동작 검증 (사용자가 "안 움직인다" 보고 → 두 차례 리팩토링 후 재검증 필요)
- BM 결정 (어필리에이트 vs PDF 가이드 vs 측정 서비스 — `PROJECT_OVERVIEW.md` § BM 참조)
- 도메인 연결, 뉴스레터 100명, GitHub + Vercel 배포

---

## 톤 — 콘텐츠 작성 시 지키는 원칙

- 시니컬하되 비웃지 않음. 차분히 환상을 깬다.
- 한국 평수·천장고·기기 기반. 영문 베끼지 않음.
- 한 글 = 한 가지 주장. 1,500~2,500자.
- 끝에는 "다음에 읽을 글" 2개 + (인테리어 글은) "IoT 한 줄 제안".
