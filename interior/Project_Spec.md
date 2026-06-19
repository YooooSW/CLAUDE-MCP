# Home My — 프로젝트 사양

> 다른 LLM/협업자에게 프로젝트 컨텍스트를 한 번에 전달하기 위한 문서.
> 이 파일 하나만 보면 톤, 구조, 기술 스택, 작성 원칙까지 파악 가능해야 함.

---

## 1. 프로젝트 개요

**프로젝트명**: Home My
**한 줄 설명**: 스마트홈과 인테리어가 만나는 한국어 콘텐츠 사이트. IoT 기술 가이드와 인테리어 라이프스타일 콘텐츠를 함께 다룸.
**최종 목표**: 콘텐츠 사이트로 검색 트래픽과 뉴스레터 구독자를 모은 뒤, 같은 브랜드로 **스마트홈 제어 허브 앱(Matter + Google Home API 연동)** 출시. 앱은 이 사이트의 후속 단계.

**타깃 독자**: 한국에서 스마트홈을 직접 꾸미려는 사람, 그리고 인테리어/공간에 관심 있지만 트렌드 추종은 피하고 싶은 사람.

---

## 2. 콘텐츠 정체성

**두 축**:
- **IoT × 인테리어** — 기술을 인테리어 도구로 다룸. "절약/자동화"가 아니라 "빛의 도구"
- **인테리어 라이프스타일** — 스타일 비판과 공간의 기본기. 트렌드를 추종하지 않고 환상을 깸

**톤**:
- 기본: **차분하고 단정한 잡지 톤** (킨포크/모노클 계열)
- 인테리어 라이프스타일 글: **시니컬** — 비웃지 않고 차분히 환상을 깬다
  - 나쁜 예: "인스타 미니멀 다 가짜다 ㅋㅋ"
  - 우리 톤: "미니멀리즘의 본래 정신과 SNS에서 소비되는 미니멀리즘은 거의 무관하다. 후자는 단지 새로운 형태의 디스플레이일 뿐이다."

**차별점**:
- 한국어 + 한국에서 실제로 구할 수 있는 기기/평수/천장고 기반
- 영문 콘텐츠를 베끼지 않음
- 사진의 미려함보다 **글의 관점**으로 승부

---

## 3. 카테고리 구조

| 슬러그 | 표시명 | tagline |
|---|---|---|
| `basics` | IoT 기초 | 스마트홈, 처음부터. |
| `interior` | 인테리어 | 공간을 읽는 법. |
| `reviews` | 기기 리뷰 | 직접 써본 것만. |
| `guides` | 가이드 | 단계별 실전. |

> `interior`는 원래 "인테리어 × IoT"였으나, 인테리어 자체를 다루는 라이프스타일 콘텐츠를 추가하면서 범위를 확장.

---

## 4. 기술 스택

**프론트엔드 (현재 단계)**
- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4**
- **next/font** — Inter(본문) + Fraunces(세리프 헤딩)
- 호스팅: **Vercel**

**뉴스레터**
- **Buttondown** — Server Action으로 API 연동, honeypot 스팸 방어
- 환경변수: `BUTTONDOWN_API_KEY`

**SEO**
- `sitemap.ts`로 자동 sitemap.xml 생성
- `robots.ts`로 robots.txt
- `opengraph-image.tsx`로 사이트 OG + 글별 동적 OG (1200×630)

**향후 앱 단계 (현 사이트 이후)**
- 모바일: Flutter 또는 React Native (iOS + Android)
- 백엔드: Python + FastAPI + Supabase
- IoT 연동: Google Home API 우선 → Matter 직접 통신 (Phase 2)

---

## 5. 디자인 시스템

**컨셉**: 미니멀 인테리어 잡지

**색상 (Tailwind v4 토큰)**
```
--background: #fafaf9   (stone-50)
--foreground: #1c1917   (stone-900)
--muted:      #78716c   (stone-500)
--border:     #e7e5e4   (stone-200)
--surface:    #ffffff
```

**타이포그래피**
- 본문: Inter
- 헤딩 (h1/h2/h3): Fraunces (세리프, letter-spacing -0.02em)

**레이아웃 원칙**
- `max-w-6xl` 컨테이너, `px-6`
- 넉넉한 여백 (섹션 `py-24`)
- 얇은 보더 (`border-border/70`) + 그리드 분할
- 둥근 모서리는 `rounded-2xl` / `rounded-full`만

---

## 6. 사이트 구조

```
/                                       홈 (Hero + 카테고리 4분할 + 최근 글 + 뉴스레터)
/{category}                             카테고리 인덱스 (basics/interior/reviews/guides)
/{category}/{slug}                      글 상세
/sitemap.xml                            자동 생성
/robots.txt                             자동 생성
/opengraph-image                        사이트 OG
/{category}/{slug}/opengraph-image      글별 동적 OG
```

---

## 7. 콘텐츠 데이터 모델

**메타데이터** (`src/lib/content.ts`)
```ts
type Post = {
  slug: string
  category: "basics" | "interior" | "reviews" | "guides"
  title: string
  excerpt: string
  date: string         // YYYY-MM-DD
  readingTime: string  // "6분"
  cover?: string       // 선택. 없으면 카테고리 톤 그라데이션
}
```

**본문** (`src/lib/posts/{slug}.ts`)
- 간이 마크다운 (`##` h2, `**굵게**`, `-` ul, `1.` ol만 지원)
- `export const body = "..."`로 export
- `src/lib/posts/index.ts`의 `postBodies`에 등록

**커버**: 사진이 없으면 카테고리별 그라데이션 + 로마 숫자(I/II/III/IV) 플레이스홀더 자동 사용

---

## 8. 현재 작성된 글 (7편)

**basics (3)**
- IoT란 무엇인가 — 공간을 다루는 사람을 위한 정의
- Matter 프로토콜이란? 2026년 현재의 위치
- Apple Home vs Google Home vs SmartThings

**interior (2)**
- 인테리어 스타일별 조명 색온도 가이드
- 거실 스마트홈 구성 추천 — 첫 30만 원

**reviews (1)**
- Philips Hue vs Yeelight — 두 달간 같이 써본 결론

**guides (1)**
- Matter 기기 페어링 하는 법 — 5분 안에

---

## 9. 추가 예정 글 — 인테리어 라이프스타일 (4편)

**톤**: 시니컬, 환상을 깨는 시선
**위치**: `interior` 카테고리
**원고 위치**: `/interior/` 폴더에 마크다운으로 선작성 (현재 폴더)

**스타일 비판 (2편)**
1. `01_미니멀리즘_비판.md` — 미니멀리즘은 가난을 비싸게 포장한 적이 있다
2. `02_맥시멀리즘_비판.md` — 맥시멀리즘은 미니멀의 반작용일 뿐인가

**공간의 기본기 (2편)**
3. `03_동선_기본기.md` — 방의 첫 번째는 가구가 아니라 동선이다 (도면 읽기, 황금 거리 mm 단위)
4. `04_낮은천장_기본기.md` — 천장이 낮은 집에서 사는 법 (한국 아파트 2.3–2.4m 현실)

**공통 마무리 패턴**: 각 글 끝에 짧게 "이 스타일/구조와 어울리는 조명/IoT 셋업" — 광고처럼 보이지 않게 자연스럽게 기존 IoT 글로 연결.

---

## 10. 글쓰기 원칙

- 한 글 = 한 가지 주장. 백과사전식 나열 금지
- 한국어 자연스러움 우선. 영어 원문 직역 같은 문장 피하기
- 가격/규격은 한국 기준 (만 원, mm, 평수)
- 각 글 끝에 "다음에 읽을 글" 2개 — 사이트 내 회유 유도
- 한 글 분량: 1,500~2,500자 (한국어 기준)
- 시니컬 톤의 글이라도 비웃지 않는다 — 차분히, 그러나 환상을 깬다

---

## 11. 향후 로드맵

| Phase | 내용 | 상태 |
|---|---|---|
| 1 | 사이트 콘텐츠 15~20편까지 확장, 도메인 연결, 뉴스레터 100명 | 진행 중 |
| 2 | Google Home Developer 등록, 앱 디자인 시안 | 대기 |
| 3 | 앱 MVP — 무드 프리셋 + Google Home OAuth + 기본 제어 | 대기 |
| 4 | Matter 직접 통신 (python-matter-server로 로컬 연동) | 대기 |

---

## 12. 저장소 위치

- 사이트 코드: `/Users/datamaker_yooseungwan/Desktop/claude mcp/home-my/`
- 인테리어 원고 (Markdown 선작성): `/Users/datamaker_yooseungwan/Desktop/claude mcp/interior/`
