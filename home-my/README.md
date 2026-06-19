# Home My

스마트홈과 인테리어가 만나는 곳. IoT 입문부터 무드 자동화까지, 공간을 다루는 사람을 위한 한국어 가이드.

## 스택

- Next.js 16 (App Router, Turbopack)
- TypeScript
- Tailwind CSS v4
- Inter + Fraunces (next/font)
- Buttondown (뉴스레터)
- Vercel (배포)

## 로컬 개발

```bash
npm install
cp .env.example .env.local   # 필요시 키 채움
npm run dev
```

→ http://localhost:3000

dev에서 `BUTTONDOWN_API_KEY`가 비어 있으면 뉴스레터 폼은 콘솔에만 로깅하고 성공 응답을 돌려줍니다(dry-run). 프로덕션에서는 키가 없으면 사용자에게 에러를 보여줍니다.

## 프로덕션 빌드

```bash
npm run build
npm run start
```

## 콘텐츠 추가

글은 두 파일을 함께 수정합니다.

1. **메타데이터** — `src/lib/content.ts`의 `posts` 배열에 항목 추가
   ```ts
   {
     slug: "new-post-slug",
     category: "basics",
     title: "...",
     excerpt: "...",
     date: "2026-06-10",
     readingTime: "5분",
     cover: "/covers/new-post.jpg",  // 선택. 없으면 카테고리 톤 그라데이션
   }
   ```
2. **본문** — `src/lib/posts/new-post-slug.ts` 파일 생성
   ```ts
   export const body = `
   ## 첫 번째 섹션

   본문 내용. **굵게**, 리스트(`- `, `1. `), `## h2`만 지원합니다.
   `;
   ```
   그 다음 `src/lib/posts/index.ts`의 `postBodies`에 등록.

빌드 시 `generateStaticParams`가 자동으로 새 글을 잡아 정적 생성합니다. sitemap.xml에도 자동 포함됩니다.

## Vercel 배포

1. GitHub 저장소에 푸시
2. Vercel에서 "New Project" → GitHub 저장소 연결
3. 환경변수 설정:
   - `BUTTONDOWN_API_KEY` — Buttondown 설정 페이지에서 발급 (https://buttondown.com/settings/api)
   - `NEXT_PUBLIC_SITE_URL` — `https://homemy.kr` 같은 실제 도메인
4. Deploy

빌드 명령은 Vercel 기본값(`next build`)을 그대로 쓰면 됩니다.

## 구조

```
src/
├── app/
│   ├── [category]/
│   │   ├── [slug]/
│   │   │   ├── page.tsx               # 글 상세
│   │   │   └── opengraph-image.tsx    # 글별 동적 OG
│   │   └── page.tsx                   # 카테고리 인덱스
│   ├── actions/subscribe.ts            # 뉴스레터 Server Action
│   ├── layout.tsx
│   ├── page.tsx                        # 홈
│   ├── opengraph-image.tsx             # 사이트 기본 OG
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── site-header.tsx
│   ├── site-footer.tsx
│   ├── newsletter-form.tsx
│   ├── post-body.tsx                   # 가벼운 마크다운 렌더러
│   ├── post-cover.tsx                  # 커버 이미지 / 그라데이션 폴백
│   └── container.tsx
└── lib/
    ├── content.ts                      # 카테고리 + 글 메타데이터
    ├── posts/                          # 글 본문 (slug.ts)
    └── site.ts                         # siteConfig
```
