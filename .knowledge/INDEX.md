# Home My — Knowledge Base 인덱스

> 이 폴더(`.knowledge/`)는 **프로젝트가 살아 움직이는 동안 갱신되는** 운영 문서들이다.
> 최상위 `*.md` 4개(`README` / `PROJECT_OVERVIEW` / `DESIGN_SYSTEM` / `EDITOR_SPEC`)가 "정적 사진"이라면,
> 이 폴더는 "흐름의 기록"이다.

---

## 새 세션에서 LLM이 따라야 할 순서

1. `INSTRUCTIONS.md` — 행동 규칙 (필독)
2. `../README.md` + `../PROJECT_OVERVIEW.md` — 정적 컨텍스트
3. `GLOSSARY.md` — 프로젝트 용어
4. `DECISIONS.md` — 이미 내린 결정 (다시 묻지 말 것)
5. `CHANGELOG.md` 최근 5개 항목 — 직전 상태
6. 작업 분류별 보조 문서:
   - 콘텐츠 작성 시: `CONTENT_GUIDE.md`
   - 디자인 변경 시: `../DESIGN_SYSTEM.md`
   - 에디터 변경 시: `../EDITOR_SPEC.md` + `../home-my/인테리어배치툴빌드명세.md`

---

## 파일 지도

```
.knowledge/
├── INDEX.md            ← 지금 보는 파일
├── INSTRUCTIONS.md     ← 행동 규칙 (LLM/협업자 모두)
├── DECISIONS.md        ← ADR — 결정 + 거절된 대안 + 이유
├── CHANGELOG.md        ← 날짜별 변경 로그
├── GLOSSARY.md         ← 프로젝트 용어집
└── CONTENT_GUIDE.md    ← 글 작성·통합 절차

/                       ← 최상위 정적 문서 (덜 바뀜)
├── README.md
├── PROJECT_OVERVIEW.md
├── DESIGN_SYSTEM.md
└── EDITOR_SPEC.md

/interior/              ← 원고 + 사양 (Direction.md가 핵심)
/home-my/               ← 실제 코드
└── 인테리어배치툴빌드명세.md  ← 정밀 에디터 원본 사양
```

---

## 누가 무엇을 갱신하는가

| 문서 | 갱신 시점 | 누가 |
|---|---|---|
| `CHANGELOG.md` | 의미 있는 변경마다 (코드/콘텐츠/디자인) | 작업 마무리 시 |
| `DECISIONS.md` | 새 결정 또는 기존 결정 번복 시 | 결정 직후 |
| `GLOSSARY.md` | 새 용어 등장 시 | 용어 첫 사용 시 |
| `INSTRUCTIONS.md` | 운영 규칙 바뀔 때만 | 드물게 |
| `CONTENT_GUIDE.md` | 글 톤·구조 패턴 바뀔 때만 | 드물게 |

---

## 갱신 원칙

- **추가는 자유, 삭제는 신중하게** — 결정을 번복할 땐 기존 항목을 지우지 말고 "Superseded by #X" 표시.
- **날짜는 절대 날짜** ("Thursday" 같은 상대 날짜 금지). YYYY-MM-DD.
- **이유를 적는다** — "왜"가 없는 변경 기록은 6개월 뒤 무용지물.
- **한국어로** — 콘텐츠 톤과 일치하게.
