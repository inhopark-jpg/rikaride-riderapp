---
name: gen-stories
description: "컴포넌트 Props를 분석해서 Storybook CSF3 story를 자동 생성. rikaride 4파일 구조 준수."
---

# Storybook Story 자동 생성

## 사용 시점

- `/gen-story`, `/gen-all-stories` 커맨드에서 호출
- 컴포넌트 구현 후 스토리 생성 시

## 먼저 읽을 것

`docs/code-rule/storybook-rule.md` 를 Read 한다. title·스토리 이름·설명·숨김·play·모드 규칙은 전부 거기 있다. 이 스킬은 절차만 담는다.

## rikaride 4파일 구조

컴포넌트 폴더에 다음 4개 파일이 모두 있어야 완결:

- `{Name}.tsx` — 구현
- `{Name}.stories.tsx` — 이 스킬이 만듬
- `types.ts` — props 타입 (**`.test.tsx` 아님** — rikaride 는 테스트 파일이 아닌 타입 파일이 4번째)
- `index.ts` — 공개 export

## 절차

1. `{Name}.tsx` 의 props 인터페이스 분석 (`types.ts` 도 함께 확인)
2. props 가운데 Figma variant·속성에 해당하는 것만 스토리로 만든다 (`storybook-rule.md` §4). props 에 있다고 Figma 에 없는 변형을 만들지 않는다
3. CSF3 + TypeScript + `satisfies Meta<typeof {Name}>` 사용
4. title·스토리 이름·숨김 태그는 `storybook-rule.md` §2·§4·§5 대로
5. `argTypes` 에 public props 매핑
6. 상호작용이 있는 컴포넌트면 `play` 로 동작을 검증한다 (`@storybook/test` 에서 `expect`, `userEvent` 등 import). 없으면 생략
7. `parameters.design` 에 Figma 노드 링크 연결 (`storybook-rule.md` §4 「값과 링크」)

## 하지 말 것

- 4파일 중 `types.ts`, `index.ts` 가 없으면 스토리만 생성하고 나머지 누락 사실을 보고하세요 (이 스킬은 스토리만 만듬 — 다른 파일은 스코프 밖)
- 컴포넌트 JSDoc(설명)를 지어내지 마세요. Figma description 이 없으면 보고합니다 (`storybook-rule.md` §4)
