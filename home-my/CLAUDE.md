@AGENTS.md

# Home My — 작업 진입점

코드를 만지기 전에 반드시 다음 문서들을 순서대로 확인.

## 1차 — 행동 규칙 (필독)
- `../.knowledge/INSTRUCTIONS.md` — 무엇은 하고 무엇은 절대 안 하는가
- `../.knowledge/DECISIONS.md` — 이미 내린 결정 (다시 묻지 말 것)

## 2차 — 정적 컨텍스트
- `../README.md` — 폴더 지도
- `../PROJECT_OVERVIEW.md` — 전체 상태
- `../interior/Direction.md` — 사이트 방향성 (가장 중요)

## 3차 — 작업 분류별
- 콘텐츠 작성: `../.knowledge/CONTENT_GUIDE.md`
- 디자인 변경: `../DESIGN_SYSTEM.md`
- 에디터 변경: `../EDITOR_SPEC.md` + `./인테리어배치툴빌드명세.md` (정밀 모드 원본 사양)

## 작업 후
- `../.knowledge/CHANGELOG.md`에 한 줄 추가 (변경 사유 포함)
- 새 결정은 `../.knowledge/DECISIONS.md`에 ADR로 기록
- 새 용어는 `../.knowledge/GLOSSARY.md`에

## 환경
- Next.js 16 + React 19 + Tailwind v4 + Pretendard
- `params`는 `Promise`. `PageProps<>` 헬퍼 사용.
- Konva·Three.js는 `dynamic({ ssr: false })` 필수.
- 빠른/정밀/3D 에디터는 **별도 store** — 합치지 말 것.

## 절대 금지
- D안 디자인 토큰 임의 변경
- 무차별 어필리에이트 / 자체 가구 판매 / 배치툴 유료화
- 톤 (시니컬하되 비웃지 않음) 깨기
- 모호한 상태에서 임의 결정
