# 코드 룰북 변경 로그

`docs/code-rule/` 아래 룰북을 수정할 때마다 여기에 한 줄 이상 기록한다.
사용자가 직접 편집한 경우든 Claude 에게 위임한 경우든 모두 남긴다.

형식:

```
## YYYY-MM-DD
- {파일명}#{섹션(선택)} — {무엇이 바뀌었는가} — {왜}
```

같은 날 여러 편집이 있으면 한 날짜 아래 여러 줄로.

---

## 2026-12-15
- storybook-rule.md#2 — `Components/Foundations` → `Components/Foundation`, 맨 위 `Foundations` 는 Design System Foundations 묶음의 토큰 문서라고 설명을 고침 — Foundation Figma 페이지 이름(단수)에 맞춤 (사용자 결정). 코드도 함께: `src/components/Foundations/` → `src/components/Foundation/`, 스토리 title·import, 루트 `CLAUDE.md`, `.claude/hooks/check-story-exists.mjs` 주석

## 2026-12-14
- storybook-rule.md — 「Figma 를 읽는 법」 행의 폴더 경로를 `design-rule/` 로 고침 — 디자인 룰북 폴더 이름이 `design-system-rule/` → `design-rule/` 로 바뀜 (경로만 바뀌고 내용 변경 없음)

## 2026-12-11
- **storybook-rule.md** 신설 — Storybook 의 위치(웹 참고 구현, 정본 Figma, 어긋나지 않게)·사이드바·Foundations 문서·컴포넌트 스토리·숨김·모드·네이티브 쪽이 읽는다는 전제·검증·실수. 루트 `CLAUDE.md` 「Storybook」, `gen-stories` 스킬, `gen-story` 명령, `figma-implementer`, `qa-reporter`, GUIDEBOOK §0·§C-3 은 요약과 이 문서 경로로 바꿈 — 스토리 규칙이 여러 곳에 사본으로 흩어져 있었고(play "최소 1개" 와 "상호작용 있을 때만" 이 어긋남), 네이티브 개발자 쪽 AI 가 Storybook 을 읽고 옮긴다는 전제가 없었다 (사용자 결정)
- **code-rule/** 폴더 신설, **TOKENS.md** 를 `docs/` 에서 옮김 (본문 변경 없음) — 문서를 Figma 를 읽는 법(`design-system-rule/`)·코드를 다루는 법(`code-rule/`)·사람용 안내(`human-guide/`)로 나눔. 기준은 `docs/README.md` 「폴더 기준」 (사용자 결정)
