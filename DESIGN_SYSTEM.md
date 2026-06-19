# Home My — 디자인 시스템 (D안 · Architectural)

> 사이트 전체에 적용된 디자인 핵심 방향.
> 시안 A/B/C/D 중 **D안 (도면 컨셉)** 선택됨.
> 원본: `home-my/dashboard_test/홈마이 사이트/homemy-d/d.css` → `home-my/src/app/globals.css`로 이식 완료.

---

## 1. 컨셉

**"인테리어 잡지가 아니라 인테리어 도면"**

- 사진의 미려함보다 정확함
- 미색 종이 위에 가는 잉크선
- 1px 그리드가 실제로 보임
- 표·체크리스트·치수가 자연스럽게 들어맞음
- 시니컬·차분한 콘텐츠 톤과 정확히 일치

### 시안 4종 중 D를 고른 이유

| 시안 | 결 | 우리 콘텐츠 적합도 |
|---|---|---|
| A. Editorial Classic | 세리프 헤딩, 좁은 컬럼 | 높음. 평범할 수 있음 |
| B. Swiss Grid | 산세리프, 강한 그리드, 흑백 | 높음. 차가워 보일 수 있음 |
| C. Dark Editorial | 다크모드 | 한글 다크모드 가독성 부담 |
| **D. Architectural** | **미색 + 1px 그리드 + 올리브 액센트** | **표/체크리스트/수치와 완벽 매칭** |

D안의 결정적 장점: 인테리어 글이 가진 **수치(60cm 통로, 2.3m 천장)·표·체크리스트**가 도면 컨셉과 1:1로 매핑됨.

---

## 2. 컬러 토큰

`home-my/src/app/globals.css` 상단에 정의됨.

```css
:root {
  /* 종이 */
  --paper:    #f7f5ef;   /* 배경 (전체 사이트) */
  --panel:    #fbfaf5;   /* 카드/패널 배경 (살짝 더 밝음) */
  --surface:  #ffffff;   /* (사용 안 함, 흰색이 필요할 때) */

  /* 잉크 */
  --ink:      #24221c;   /* 본문 검정 (완전 검정 아님) */
  --ink2:     #5e5b51;   /* 부제 / dek */
  --soft:     #938f80;   /* 캡션 / 메타 / 비활성 */

  /* 선 */
  --line:     #d8d3c5;   /* 가는 구분선 */
  --line2:    #e4dfd2;   /* 더 가는 그리드선 */

  /* 액센트 — 올리브 */
  --accent:      #5a6e3a;
  --accent-ink:  #46582c;   /* 호버 시 진한 액센트 */

  /* 그리드 배경 */
  --grid: rgba(56, 52, 40, 0.075);

  /* 타이포 기본 크기 */
  --body-size: 17.5px;

  /* 사이트 최대 폭 */
  --maxw: 1240px;
}
```

### 사용 위치
- `body` 배경: `--paper`
- 본문 글자: `--ink`
- 카드 hover: `--panel`
- 액센트 (링크 hover, 카테고리 강조): `--accent` / `--accent-ink`
- 경고/에러: `#c64a4a` (충돌 시 빨간 외곽선)

---

## 3. 타이포그래피

### 폰트
- **Pretendard** (CDN: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css`)
- next/font 안 씀. layout.tsx의 `<head>`에서 `<link>`로 직접 로드.
- 사유: D안이 단일 산세리프(Pretendard) 기반. Inter/Fraunces 혼용은 시안과 결이 안 맞음.

### 크기 위계

| 요소 | 크기 | 두께 | letter-spacing |
|---|---|---|---|
| Hero h1 | `clamp(38px, 6vw, 70px)` | 800 | -0.028em |
| 글 상세 h1 | `clamp(34px, 5vw, 58px)` | 800 | -0.027em |
| 카테고리 h1 | `clamp(40px, 6vw, 68px)` | 800 | -0.028em |
| 카드 h3 | 25px | 700 | -0.025em |
| 본문 h2 | 25px | 800 | -0.02em (`border-top: 1px solid ink` + `padding-top: 22px`) |
| 본문 p | 17.5px | 400 | line-height 1.9 |
| 본문 p.lead | 19.5px | 400 | line-height 1.9 (첫 단락) |
| 메타·캡션 | 10.5~11.5px | 600 | 0.04~0.18em uppercase |

### 한국어 처리 (필수)
- 모든 long-form 텍스트에 `word-break: keep-all` — 한국어 단어 단위 줄바꿈
- 본문 max-width 680px — 한글 가독선

---

## 4. 레이아웃

### 사이트 액자 (sheet)
사이트 전체를 둘러싸는 외곽선 + 4개 코너 마커.

```css
.sheet {
  max-width: var(--maxw);    /* 1240px */
  margin: 22px auto;
  border: 1px solid var(--ink);
  position: relative;
}
.sheet::before, .sheet::after {
  content: '';
  position: absolute;
  width: 9px; height: 9px;
  border: 1px solid var(--ink);
}
.sheet::before { top: 7px; left: 7px; border-right:none; border-bottom:none; }
.sheet::after  { bottom: 7px; right: 7px; border-left:none; border-top:none; }
```

→ "이 사이트는 한 장의 도면 시트다"라는 인상.

### 배경 그리드
`body` 전체에 1px 그리드가 깔림.

```css
body {
  background-color: var(--paper);
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 46px 46px;
}
```

### 에디터 풀스크린 예외
배치툴 페이지(`/editor*`)는 액자/그리드/풋터가 방해되므로 `body:has(.editor-fullscreen)` 셀렉터로 모두 비활성화.

---

## 5. 헤더 (도면 헤더)

```
┌──────────────────────────────────────────────────────────────┐
│  HOME MY  │ Sheet  │ Subject              │ 네비게이션      │
│           │ A—01   │ 공간을 다루는 사람을  │ 홈·인테리어... │
└──────────────────────────────────────────────────────────────┘
```

- `HOME MY` 워터마크 (좌측, 굵음 800)
- Sheet 코드 — 페이지별로 자동 변경 (`A—01` 홈 / `A—02` 글 / `A—03` 카테고리 / `A—04` 정밀 에디터 / `A—05` 빠른 / `A—06` 3D)
- Subject — 페이지 제목
- 모바일: 햄버거 → 풀스크린 mnav (큰 30px 글자, 그리드 배경 유지)

---

## 6. 카테고리 4분할 — Legend

홈 화면의 핵심 위계 표현. 4개 카테고리가 4가지 도면 패턴으로 차별화.

| 카테고리 | 패턴 | 의미 |
|---|---|---|
| `interior` | ■ (꽉 찬 검정) | 메인 — 가장 무거움 |
| `basics` | ⩘ 사선 (45°) | 기초 — 구조선 |
| `guides` | ☰ 가로선 | 단계 — 라인 |
| `reviews` | □ (테두리 + 안쪽 올리브 점) | 개별 검증 — 점 |

구현: `src/components/category-square.tsx`.

```tsx
<CategorySquare pattern="solid" />     // ■
<CategorySquare pattern="diag" />      // ⩘
<CategorySquare pattern="horiz" />     // ☰
<CategorySquare pattern="dot" />       // □ + 올리브
```

---

## 7. 본문 컴포넌트 (`PostBody`)

`src/components/post-body.tsx` — 가벼운 마크다운 파서. 다음 구문 지원:

| 구문 | 결과 | 스타일 |
|---|---|---|
| `## H2` | `<h2>` | 상단 border-top + padding-top 22px |
| `[lead]본문` | 첫 단락 강조 | 19.5px, ink 진하게 |
| `> 인용` | blockquote.pull | 좌측 2px olive border + 25px 굵게 |
| `[checklist]` 다음 `- 항목` | 토글 가능한 체크리스트 | 클릭하면 ✓ + olive 배경 |
| `| col | col |` + `|---|---|` | 데이터 테이블 | ink 보더 + 마지막 컬럼은 olive 색 강조 |
| `- 항목` / `1. 항목` | ul / ol | 기본 |
| `**굵게**` | strong | font-semibold |

→ 인테리어 글 4편의 모든 표/체크리스트/blockquote가 별도 손질 없이 그대로 매핑됨.

---

## 8. 뉴스레터 폼

D안 시안 그대로. 단일 박스 안에 input + button.

```
┌────────────────────────────────────┐
│ 이메일 주소           │  구독       │ ← border: 1px solid ink
└────────────────────────────────────┘
  ↑ input (테두리 없음)    ↑ olive 배경, 흰 글자
```

Buttondown Server Action 연동. honeypot 스팸 방어. 환경변수 `BUTTONDOWN_API_KEY` 필요 (dev에서는 dry-run).

---

## 9. 반응형 브레이크포인트

| 폭 | 변화 |
|---|---|
| ≥1280px | 풀 헤더 (Sheet + Subject 블록 모두 보임) |
| 1024~1280px | Subject 블록 숨김 |
| 920~1024px | Sheet 블록도 숨김, 네비게이션 글자 작아짐 |
| <920px | 햄버거 메뉴, 카테고리 2열, 본문 컬럼 100%, 풋터 컬럼 쌓임 |
| <560px | 카테고리 1열 |

---

## 10. 디자인 적용 — 페이지별

### 홈 (`/`)
```
[sheet 액자]
├ 헤더 (A—01)
├ Hero
│   ├ ↤ Vol. 1 · 2026         ←→  1:1 ↦       (dim 라벨)
│   ├ 공간을 읽는 법 / 인테리어   (kicker)
│   ├ 가장 최근 인테리어 글 제목 (h1, 70px)
│   ├ excerpt (dek)
│   └ 편집부 · 2026.MM.DD · 9분 읽기 (메타)
├ 표지 이미지 (FIG. 01)
├ 범례 — Legend (카테고리 4분할)
├ 추천 글 (2장 카드)
├ 최근 글 (4행 리스트)
├ 뉴스레터 박스
└ 풋터
```

### 카테고리 (`/[category]`)
```
├ 헤더 (A—03)
├ 큰 사각형 + CAT. 01 — INTERIOR
├ "인테리어" (h1, 68px)
├ 카테고리 설명
├ 통계 (글 수 · 격주 · 협찬 0)
├ 글 리스트 (이미지 + 제목 + 발췌)
└ 뉴스레터
```

### 글 상세 (`/[category]/[slug]`)
```
├ 헤더 (A—02)
├ breadcrumb (홈 / 인테리어 / 공간을 읽는 법)
├ 제목 (58px)
├ excerpt (dek)
├ 메타 4분할 (글 · 발행 · 분량 · 도면)
├ 커버 이미지 (FIG. 01)
├ 본문 (max-width 680px, line-height 1.9)
│   └ h2 / lead / blockquote / table / checklist
├ 이어 읽기 (같은 카테고리 2편)
└ 뉴스레터
```

---

## 11. OG 이미지 (1200×630)

`opengraph-image.tsx` — `next/og`.

- 사이트 OG: 미색 배경 + "HOME MY · A—01" + "공간을 읽는 법." (88px 800)
- 글별 OG: 미색 배경 + "HOME MY · A—02" + 카테고리 라벨 + 글 제목

색·폰트 모두 D안 토큰과 동일.

---

## 12. 안 한 것 / 미세조정 여지

- 실제 사진 미적용 (모든 글이 placeholder)
- 다크모드 — 안 함 (D안이 미색 종이라 다크 변환이 의미 없음)
- 애니메이션 — 의도적으로 최소화 (hover 시 색 전환 정도만)
- 폰트 변형 — 한 가지 폰트(Pretendard) + 일부 mono (`font-variant-numeric: tabular-nums`)
