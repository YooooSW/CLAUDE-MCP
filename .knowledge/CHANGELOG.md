# Home My — 변경 로그

> 의미 있는 변경마다 한 줄. 최신이 위.
> 형식: `## YYYY-MM-DD — 카테고리: 한 줄 요약`
> 카테고리: `feat` (새 기능) / `content` (글) / `design` (디자인) / `fix` (버그) / `decision` (결정) / `docs` (문서) / `refactor` (구조) / `chore` (잡일)

---

## 2026-06-19 — docs: KB 인프라 구축

- `.knowledge/` 폴더 신설. `INDEX`, `INSTRUCTIONS`, `CHANGELOG`, `DECISIONS`, `GLOSSARY`, `CONTENT_GUIDE` 6개 문서 작성
- 최상위 4개 정적 문서(`README`/`PROJECT_OVERVIEW`/`DESIGN_SYSTEM`/`EDITOR_SPEC`)는 그대로 유지
- **왜**: 매 세션마다 컨텍스트 복원에 들어가는 비용이 큼. 운영 문서를 흐름에 맞게 분리해 유지보수 가능하게.

## 2026-06-19 — docs: 최상위 정리 문서 4종 작성

- `README.md` (95줄), `PROJECT_OVERVIEW.md` (254줄), `DESIGN_SYSTEM.md` (290줄), `EDITOR_SPEC.md` (333줄)
- **왜**: 새 LLM 세션 시 한 번에 컨텍스트 복원하기 위함.

## 2026-06-19 — feat(3d): TransformControls 안정화 (검증 미완)

- 사용자 보고 "가구가 안 움직임" → ref 기반 → useState 보관 방식으로 두 차례 리팩토링
- OrbitControls·TransformControls 충돌 방지 (드래그 중 OrbitControls 비활성화)
- **상태**: 사용자 측 재검증 필요. CHANGELOG 다음 항목에서 확정.
- 파일: `src/editor/three/Scene3D.tsx`

## 2026-06-19 — feat: 3D 프로토타입 (`/editor/3d`)

- Three.js + r3f + drei 도입 (three 0.184, r3f 9.6, drei 10.7)
- Canvas + 바닥 + 벽 2면 + 조명 + 그림자 + 그리드
- 카탈로그 8종 → 카테고리별 단색 박스
- TransformControls (이동/회전) + OrbitControls
- 우측 PropertyPanel — X/Z/W/D/H/회전/색상
- **목적**: "3D 가능성 체감용" 1주 프로토 (작업 30분 ≪ 1주)
- **다음 단계 결정 보류**: Tier 1~3 — 콘텐츠 정체 우려로 일단 보류

## 2026-06-19 — feat(quick): 드래그 박스 그리기 모드 (`/editor/quick`)

- 카탈로그 없이 캔버스에 마우스 드래그로 박스 생성
- 드롭 직후 라벨 input 인라인 오버레이 자동 활성화
- 클릭 선택 + Konva Transformer로 이동/리사이즈/회전, R 키 회전, Delete 삭제
- PNG 저장 (`stage.toDataURL({ pixelRatio: 2 })`)
- 헤더 "배치 툴" 기본 진입을 `/editor`에서 `/editor/quick`으로 변경
- **왜**: 오늘의집 수준 도달은 비현실적. 입력 부담 최소화가 우리 사이트와 더 맞음.

## 2026-06-19 — feat: 정밀 모드 배치툴 (`/editor`)

- 명세 `home-my/인테리어배치툴빌드명세.md` §1~9 구현
- Room (폴리곤) / Opening / FurnitureItem / FloorPlan
- 카탈로그 8종, 50mm 그리드 + 벽 스냅(우선)
- 4점 point-in-polygon 경계 검사 → **이탈 시 마지막 유효 위치 자동 복원**
- SAT 충돌 검사 (막진 않음, 빨강 경고만)
- 90도 스냅 + Shift 15도 (사용자 결정)
- 문 스윙 1/4원 가구 침범 시 "문 막힘" 경고
- localStorage 자동 저장 + JSON 다운로드/업로드
- **미구현**: DimensionOverlay (가구–벽 4방향 간격)

## 2026-06-19 — design: D안 (도면 컨셉) 사이트 전체 적용

- `dashboard_test/홈마이 사이트/` HTML 시안 → Next.js 컴포넌트로 이식
- Pretendard 단일 폰트 (Inter/Fraunces 제거)
- 미색 종이 + 1px 그리드 + 올리브 액센트 + sheet 액자
- 카테고리 4분할에 4가지 도면 패턴 적용
- 새 컴포넌트: `category-square.tsx`, `post-body.tsx` 확장 (표/체크리스트/blockquote/lead)
- `globals.css`에 `:has(.editor-fullscreen)` 셀렉터로 에디터 페이지 sheet/footer 제거

## 2026-06-19 — content: 인테리어 글 4편 통합

- `minimalism-critique`, `maximalism-critique`, `circulation-basics`, `low-ceiling-basics`
- 원고 위치: `interior/0[1-4]_*.md` → 본문은 `home-my/src/lib/posts/*.ts`로 변환
- 메타데이터: `src/lib/content.ts`에 등록
- **카테고리 재편**: `interior` title "인테리어 × IoT" → "인테리어", tagline "공간을 짓는 기술." → "공간을 읽는 법."
- **결과**: interior 6편(메인) / basics 3 / reviews 1 / guides 1, 총 11편

## 2026-06-19 — decision: 사이트 정체성 전환

- Before: "IoT 콘텐츠 사이트 → 스마트홈 제어 앱" 깔때기
- After: "공간을 다루는 사람을 위한 한국어 가이드" (인테리어 본진)
- **왜**: 시니컬한 인테리어 글이 IoT 자료성 글보다 더 강한 차별점. 한 사이트에서 두 갈래 다 1등 불가능. 인테리어를 본진으로 잡고 IoT는 도구 챕터로 흡수.
- 자세한 내용: `interior/Direction.md`

## (이전) — 초기 스캐폴딩

- Next.js 16 + React 19 + Tailwind v4 프로젝트 생성
- 글 7편 (basics 3 / interior 2 / reviews 1 / guides 1) 초기 통합
- Buttondown 뉴스레터 Server Action
- sitemap/robots/OG 자동 생성
- 첫 디자인 (stone 팔레트 + Inter + Fraunces) — D안 적용으로 폐기됨
