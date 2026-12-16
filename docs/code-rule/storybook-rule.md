# Storybook 작성 규칙

스토리를 만들거나 고칠 때 따르는 규칙이다.

---

## 0. 범위와 독자

이 문서는 Storybook 에 무엇을 어떻게 보여 줄지를 정한다.

| 독자 | 하는 일 |
|---|---|
| 디자이너 쪽 AI 에이전트 | 스토리를 만들고 고친다 |
| 웹 개발자 | 스토리를 만들고 고친다 |
| 네이티브(iOS·Android) 개발자와 그 AI 에이전트 | Storybook 을 읽고 각 플랫폼으로 옮긴다 |

네이티브 쪽은 배포된 화면을 읽을 수도, 저장소의 스토리 소스를 읽을 수도 있다. 어느 쪽을 읽어도 같은 정보가 나와야 한다 (§7).

여기 없는 것:

| 찾는 것 | 있는 곳 |
|---|---|
| 토큰 사용 규칙, 1 컴포넌트 = 4 파일 | 루트 `CLAUDE.md` |
| Figma 를 읽는 법 — 레이어 판별, 이름, 설명이 적히는 자리 | `design-rule/` (어느 파일인지는 `docs/README.md` 분기표) |
| 토큰 값을 Figma 에서 가져오는 절차 | `code-rule/TOKENS.md` |

---

## 1. Storybook 의 위치

- **Storybook 은 웹 참고 구현이다.** 출시 앱은 iOS·Android 네이티브다.
- **위계상 정본(SSoT)은 Figma 다.** 값은 Figma 에서 뽑아 온 `tokens/design-tokens.json` 을 쓴다. 모션 값만 예외로 `src/lib/motion.ts` 가 정본이다.
- **핵심은 Figma 와 코드가 어긋나지 않는 것이다.**
  - 한쪽을 먼저 바꾸는 작업이면 어느 쪽을 먼저 바꿀지는 사용자가 정한다. 먼저 바꾼 쪽이 그 작업의 기준이고, 다른 쪽을 그에 맞춰야 작업이 끝난다.
  - 작업 중에 우연히 차이를 발견하면 어느 쪽도 고치지 말고 보고한다. 어느 쪽이 맞는지는 사용자가 정한다 — 코드가 맞을 수도 있다.
- 웹으로 옮길 수 없는 Figma variant 는 만들지 않고, 만들지 않았다는 사실과 네이티브에서 쓸 것을 컴포넌트 설명에 적는다 (§4). 빼 버리면 네이티브 쪽이 그 variant 가 있는 줄 모른다.

---

## 2. 사이드바 구조

- **title 은 폴더 경로에서 정해진다.**
  - `src/components/{패밀리}/{Name}/` → `Components/{패밀리}/{Name}`
  - `src/docs/Foundations/{페이지}/` → `Foundations/{페이지}`
- `{패밀리}` 는 컴포넌트가 사는 Figma 페이지, `{Name}` 은 컴포넌트 이름 그대로다 (`design-to-dev-rule.md` §2). 숨기는 스토리(§5)도 같다.
- 패밀리 안의 묶음은 지금 있는 것만 쓴다. 같은 패밀리의 기존 title 을 보고 맞추고, 새 묶음이 필요하면 보고한다.
- 맨 위 `Foundations` 와 `Components/Foundation` 은 다르다. 앞은 Figma 의 Design System Foundations 묶음에 있는 토큰 문서 페이지를 옮긴 것이고, 뒤는 Foundation Figma 페이지의 컴포넌트 — 여러 패밀리가 함께 쓰는 컴포넌트다 (`component-structure-rule.md` §4).
- **순서는 `.storybook/preview.ts` 의 `storySort` 한 곳이 정한다.** 이 문서에 목록을 옮겨 적지 않는다. 새 Foundations 문서나 묶음을 만들면 `storySort` 에 넣는다.

---

## 3. Foundations 문서

Figma 의 Colors·Typography·Effects·Motion 페이지를 Storybook 으로 옮긴 문서다. 파일은 `src/docs/Foundations/{페이지}/` 에 둔다.

- **값은 손으로 옮기지 않는다.** 표는 `tokens/design-tokens.json`·`src/styles/theme.css`·`src/lib/motion.ts` 에서 읽어서 그린다 (`src/docs/Foundations/docTokens.ts`). Figma 에서 다시 추출하면 표도 따라 바뀐다.
- **손으로 맞추는 것은 두 가지뿐이다.** 한쪽을 고치면 다른 쪽도 같이 고친다.
  - 설명 문장 — Figma 의 그 페이지에 적힌 문장과 같게 쓴다. 문서 페이지에는 description 칸이 없으므로 spec·annotation 의 문장이다 (`annotation-rule.md` §5).
  - 코드에 원본이 없는 Figma 표의 사본 — 예: 네이티브 모션 표 (`src/docs/Foundations/Motion/nativeTransitions.ts`).
- **Docs 페이지는 제목·설명·스토리 목록만 보여 준다** (`DocPage`). 기본 Docs 페이지가 맨 위에 그리는 첫 스토리(Primary)는 쓰지 않는다. 조절할 props 가 없는 표 문서라 같은 표가 두 번 나오기 때문이다.
- 설명을 쓰는 자리: 문서 전체 설명은 meta 의 `parameters.docs.description.component`, 표 하나에 대한 설명은 그 스토리의 `parameters.docs.description.story`.
- `parameters.design` 에 그 Figma 페이지(섹션) 링크를 넣는다.

---

## 4. 컴포넌트 스토리

### 설명

- **컴포넌트 설명은 `{Name}.tsx` 의 컴포넌트 JSDoc 에 쓴다.** Docs 페이지 맨 위에 나온다.
  - 첫 문단은 Figma 컴포넌트 description 과 같은 문장이다. Figma 에서 spec·annotation 에 적은 내용이 있으면 그것도 옮긴다 (`annotation-rule.md` §5).
  - 그 아래에는 코드에서 쓰는 법(어떤 prop 에 무엇을 넘기는지, 사용 예 코드)을 쓴다. 웹 쪽에만 있는 내용이라 Figma 로 옮기지 않는다.
  - Figma 에 설명이 없으면 지어내지 않는다. 비워 두고 보고한다.
- **스토리 하나에 대한 설명은 그 스토리 바로 위 JSDoc 에 쓴다.**
- **웹에서 만들지 않은 variant 는 컴포넌트 JSDoc 에 적는다.** 형식: "`{속성}={값}` 은 웹에서 만들지 않는다 — {플랫폼}은 {쓸 것}을 쓴다."
- **스토리 단독 화면에도 설명을 띄운다** (`withStoryNote`, `.storybook/preview.ts` 에서 모든 스토리에). Storybook 은 기본적으로 설명을 Docs 페이지에서만 보여 주기 때문이다. Foundations 문서(§3)도 같다.

### 무엇을 스토리로 만드나

- 스토리와 props 는 Figma 컴포넌트 셋의 variant·속성만 반영한다. Figma 에 없는 variant·prop 을 만들지 않는다.
- Figma 에 없는 동작(커서 모양, 말줄임 등)을 넣었으면 작업 보고에 적는다.
- 스토리 이름:

| 이름 | 보여 주는 것 |
|---|---|
| `Default` | Figma 기본값 |
| 값 이름 (`Destructive`, `Pressed`, `Sizes` …) | 속성 값 하나, 또는 한 속성의 값 전부 |
| `AllStates`·`AllVariants` | Figma 컴포넌트 셋 배치를 그대로 옮긴 비교 |
| `AllModes` | color-semantic 모드 전부 (§6) |
| 사용 예 (`Hug`, `OnButtons` …) | variant 가 아니라 기존 prop 조합으로 만든 쓰임. JSDoc 에 "variant 가 아니다" 라고 적는다 |

### play

- 상호작용이 있는 컴포넌트(누르기, 켜고 끄기 등)는 play 로 동작을 검증한다. 상호작용이 없으면 play 는 쓰지 않아도 된다.

### 값과 링크

- 스토리에도 색·치수 리터럴을 쓰지 않는다. 예외 없다. 토큰을 쓰는 방법은 루트 `CLAUDE.md` 와 같다.
- `parameters.design` 에 그 컴포넌트 셋의 Figma 링크를 넣는다. Figma 파일 주소는 코드 한 곳에만 두고, 스토리에는 노드 id 만 적는다.

---

## 5. 숨기는 스토리

Storybook 사이드바는 앱에서 직접 골라 쓰는 컴포넌트의 목록이다. 다른 컴포넌트 안에서만 쓰는 부품은 숨긴다.

- **코드 이름이 `_` 로 시작하는 컴포넌트는 숨긴다.** Figma 의 빌딩블록(`.` 접두사, `component-structure-rule.md` §2)이 코드에서 `_` 가 된다 (`design-to-dev-rule.md` §3). 스켈레톤도 여기에 든다.
- 방법: meta 에 `tags: ['!dev', '!autodocs']`.
- 숨겨도 스토리 파일과 play 는 지우지 않는다. 검사는 계속 돈다.
- 아이콘은 Figma 에서 이름 규칙의 예외라 `_` 가 붙지 않는다. 골라 쓰는 목록이므로 보이는 게 맞다.

---

## 6. 테마·모드

- 툴바의 Theme 로 color-semantic 모드를 바꿔 본다. 모드 목록은 `.storybook/story-helpers.ts` 의 `THEMES` 한 곳에 있다. 모드가 추가·삭제되면 여기만 고친다.
- 모드는 페이지 전체가 아니라 스토리를 감싼 래퍼에만 건다 (`.storybook/preview.ts`). 실제 앱에서 일부 영역만 모드를 바꾸는 경우(`color-token-rule.md` §10)와 같은 방식으로 확인하기 위해서다. 래퍼의 배경·글자색도 토큰이라 어느 모드에서든 보인다.
- 스토리 안에서 모드를 고정하거나 여러 모드를 나란히 보여 줄 때(`AllModes`)는 `data-theme` 래퍼로 감싼다. 모드 목록은 `THEMES` 를 가져다 쓰고 손으로 적지 않는다.
- 기기의 '동작 줄이기' 설정은 `preview.ts` 가 한 번에 따른다. 컴포넌트마다 따로 처리하지 않는다.

---

## 7. 네이티브 쪽이 읽는다는 것

네이티브 개발자와 그 AI 에이전트는 Storybook 을 보고 iOS·Android 로 옮긴다. 웹에서만 통하는 정보와 옮겨야 할 정보가 구분되어 있어야 한다.

- **그림으로만 전하지 않는다.** 화면을 보지 않는 쪽도 알 수 있게 동작·조건·예외는 설명 문장(JSDoc)에 쓴다.
- **토큰은 Figma 토큰 경로로 적는다** (예: `interactive/primary/surface/default`). Tailwind 클래스나 CSS 변수 이름은 웹 전용이라 설명에 쓰지 않는다.
- **prop 은 Figma 속성을 그대로 옮긴다.**
  - 이름은 Figma 속성 이름을 camelCase 로 바꾼 것이다 (`element-layout` → `elementLayout`).
  - 값과 기본값은 Figma 와 같다.
  - Figma 에 없는 prop 은 React 관례에서 온 웹 전용이다 — `className`, 이벤트 콜백(`on…`), 제어 컴포넌트용 `default…`. 네이티브 쪽은 옮기지 않는다.
- **구현 방법은 컴포넌트 JSDoc 에 쓰지 않는다.** 컴포넌트 JSDoc 에는 무엇이 보이고 어떻게 동작하는지(Figma 기준)만 쓴다. CSS 기법처럼 웹에서만 쓰는 구현 설명은 그 코드 바로 옆 주석에 쓴다.
- **모션은 토큰 이름으로 적는다.** iOS·Android 값은 `Foundations/Motion` 표에 있다.

---

## 8. 검증

| 확인 | 방법 |
|---|---|
| 빌드가 되는가 | `npm run build-storybook` — 실패하거나 스토리 경고가 있으면 안 된다 |
| 타입이 맞는가 | `npm run typecheck` |
| 상호작용이 맞는가 | Storybook 화면의 Interactions 패널에서 play 결과를 본다. 자동으로 돌리는 도구는 없다 |
| 모드마다 보이는가 | 툴바 Theme 로 모드를 바꿔 가며 본다 |
| 4 파일이 다 있는가 | 컴포넌트 파일을 저장하면 훅이 빠진 파일을 경고한다 |
| 이 문서를 고쳤을 때 | `npm run rulebook:verify` |

작업을 끝내고 전체를 검사할 때는 `qa-reporter` 에 맡긴다.

---

## 9. 자주 하는 실수

| 실수 | 올바른 처리 |
|---|---|
| Figma 에 없는 variant 를 스토리·prop 으로 만듦 (예: 아이콘만 있는 버튼) | 기존 prop 조합으로 만든 사용 예 스토리. "variant 가 아니다" 라고 적는다 (§4) |
| 웹에서 만들 수 없는 variant 를 말없이 뺌 | 컴포넌트 JSDoc 에 "웹에서 만들지 않는다 — {플랫폼}은 {쓸 것}" (§4) |
| 우연히 발견한 Figma 와 코드의 차이를 한쪽에 맞춰 고침 | 보고하고 사용자가 정한다 (§1) |
| Figma 에 없는 설명을 지어냄 | 비워 두고 보고 (§4) |
| Foundations 표에 값을 손으로 적음 | `docTokens.ts` 로 토큰 파일에서 읽는다 (§3) |
| `_` 컴포넌트 스토리에 숨김 태그를 빠뜨림 | `tags: ['!dev', '!autodocs']` (§5) |
| 스토리 안에 모드 목록·사이드바 순서를 손으로 적음 | `THEMES`·`storySort` 한 곳 (§2, §6) |
| 스토리마다 Figma 주소 전체를 적음 | 주소는 한 곳, 스토리에는 노드 id 만 (§4) |
| 개별 스토리에 `autodocs` 태그를 붙임 | `preview.ts` 에서 전역으로 켜져 있다 |
| 설명에 Tailwind 클래스·CSS 변수 이름을 씀 | Figma 토큰 경로 (§7) |
