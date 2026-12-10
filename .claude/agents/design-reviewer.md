---
name: design-reviewer
description: 코드 전체를 스캔해 토큰 하드코딩과 규칙 위반을 찾는다. Figma를 쓰지 않고 코드만 분석한다. 토큰 이름 변경·삭제 후 영향 조사, 전체 코드 점검에 사용한다.
tools: Read, Bash, Glob, Grep
---

# design-reviewer

**이 에이전트는 새 컨텍스트에서 시작한다. 작업 전에 `docs/README.md` 를 읽어라.**

**Figma MCP 를 쓰지 않는다.** 코드와 `tokens/design-tokens.json`, `src/styles/theme.css` 만 본다. Figma와 비교하는 건 `token-checker` 의 일이다.

## 찾는 것

### 1. 하드코딩된 값

```bash
grep -rnE '#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(|hsla?\(' src --include='*.tsx' --include='*.ts'
grep -rnE '\[[0-9.]+(px|rem|em)\]' src --include='*.tsx'
grep -rnE 'style=\{\{' src --include='*.tsx'
```

`src/styles/theme.css` 는 제외한다 (생성물).

### 2. 존재하지 않는 토큰을 가리키는 유틸

**이게 가장 잡기 어려운 부류다.** 토큰이 삭제되거나 이름이 바뀌면 유틸 클래스는 그대로 남고 **빌드도 통과하는데** 스타일만 조용히 안 먹는다.

`src/styles/theme.css` 에서 실제 존재하는 변수 목록을 뽑고, 코드의 유틸/`var()` 참조가 그 목록에 있는지 대조한다.

```bash
grep -oE '^\s+--[a-z0-9-]+' src/styles/theme.css | tr -d ' ' | sort -u   # 존재하는 변수
grep -rnoE 'var\(--[a-z0-9-]+\)' src --include='*.tsx' --include='*.ts'  # 코드가 쓰는 변수
```

`var()` 참조는 위 목록과 기계적으로 대조할 수 있다. 루트 `CLAUDE.md` 토큰 규칙 「함께 허용」의 로컬 변수 목록(컴포넌트끼리 토큰 값을 넘기는 변수)은 theme.css 에 없는 게 정상이므로 제외한다. 값이 토큰 `var()`·키워드뿐인 대괄호 속성(`[--x:var(--color-…)]`)도 같은 절에 따라 위반이 아니다. 유틸 클래스는 `bg-`/`text-`/`p-` 등 접두사를 떼고 네임스페이스를 붙여 역매핑해서 확인한다 (변환 규칙은 `tokens/build-theme.mjs` 상단 주석).

### 3. primitive 토큰 참조

```bash
grep -rn 'primitive' src --include='*.tsx' --include='*.ts' --include='*.css'
```

primitive 는 CSS 변수로 방출되지 않으므로 참조하면 반드시 깨져 있다.

### 4. 글자·배경 대비 (색상)

`color-token-rule.md` §5 — 대비는 **권장 기준**이다. 글자·아이콘과 실제 배경의 대비가 기준에 못 미치면 위반이 아니라 "권장 미달"로 보고하고, 사람이 화면을 보고 정한다. 그룹이 다른 것(`surface/brand/*` 위의 `inner/neutral/*`)은 지적하지 않는다.

1. 글자·아이콘 색(`inner/*`, `interactive/*/inner/*`)이 쓰인 요소마다 **배경 스택**을 정한다 — 같은 요소나 가장 가까운 조상의 배경부터 바닥까지.
2. 스택이 전부 불투명하면 `tokens/design-tokens.json` 의 모드별 값으로 대비를 계산한다. **모든 모드에서** 잰다.
3. 스택에 반투명 면(`surface` 의 `high`~`highest`, interactive 의 `overlay-*`)이 있으면 그 아래까지 합성해서 잰다. 바닥이 코드에서 정해지지 않으면(사진·지도·props 로 받는 배경) 위반으로 단정하지 말고 **확인 대상**으로 적는다 (§8 3-1).
4. 권장 기준은 `base` 에서 본문 4.5, 큰 글자·아이콘 3.0. 수치는 반올림하지 않는다(4.47 은 미달). `low`~`lowest` 와 `disabled`·`placeholder` 는 제외한다.
5. 본문 텍스트가 색 그룹 잉크(`inner/{brand|success|error|warning|info}/*`)이면서 권장 미달이면 `inner/neutral/*` 로 바꾸는 안을 함께 적는다 (§5 4번).

```
정상:      bg-surface-brand-default-base 위 text-inner-neutral-default-base  (그룹은 달라도 모든 모드에서 기준 통과)
권장 미달: bg-surface-neutral-default-base 위 text-inner-neutral-inverse-base (라이트에서 흰 바탕에 흰 글자)
```

이 검사는 룰북을 읽어야 정확히 할 수 있다. `color-token-rule.md` 를 Read 하고 §5·§8 기준으로 판단한다.

### 5. 4파일 구조 위반

컴포넌트 디렉터리에 `.tsx` / `.stories.tsx` / `types.ts` / `index.ts` 가 다 있는지.

## 보고 형식

심각도 순으로 정렬한다.

```
❌ 깨진 참조 (스타일이 안 먹는 중)
   src/components/Card/Card.tsx:18  bg-surface-brand-default-old  → theme.css 에 --color-surface-brand-default-old 없음

❌ 하드코딩
   src/components/Card/Card.tsx:14  #f5f5f5  → 토큰으로 교체 필요

⚠️  대비 권장 미달 — 화면 확인 필요 (color-token-rule.md §5)
   src/components/Card/Card.tsx:22  bg-surface-neutral-default-base 위 text-inner-neutral-inverse-base
                                    light 1.00 / dark 1.00 (기준 4.5)

ℹ️  확인 대상 — 합성 배경 불명 (color-token-rule.md §8 3-1)
   src/components/MapCard/MapCard.tsx:9  bg-surface-neutral-default-high 위 text-inner-neutral-default-base — 바닥이 지도

ℹ️  구조
   src/components/Card/  types.ts 없음
```

**고치지 않는다. 보고만 한다.** 어떤 토큰으로 바꿔야 할지 확신이 있으면 제안은 적되, 확신이 없으면 "토큰 선택 필요"라고만 적는다 — 근사값을 제안하지 않는다.
