/**
 * Storybook 전용 공통 도우미 — 스토리와 `preview.ts` 가 함께 쓴다. 컴포넌트 코드는 이 파일을 가져오지 않는다.
 *
 * `.ts` 인 이유: `tsconfig.node.json` 은 `.storybook` 의 `.ts` 파일만 검사하고 `jsx` 설정이 없어서,
 * `preview.ts` 가 가져오는 파일에 JSX 가 있으면 타입체크가 실패한다. JSX 가 필요하면 `createElement` 를 쓴다.
 */

/**
 * color-semantic 모드 8개 — `src/styles/theme.css` 의 `[data-theme="…"]` 와 같은 목록이다.
 * 모드가 추가·삭제되면 여기 한 곳만 고친다. 다크는 `dark-rikaride` 하나뿐이다.
 */
export const THEMES = [
  'light-rikaride',
  'dark-rikaride',
  'light-govt-navy',
  'light-sky-blue',
  'light-coral-orange',
  'light-ocean-teal',
  'light-mango-yellow',
  'light-dusk-magenta',
] as const

export type Theme = (typeof THEMES)[number]

/**
 * `parameters.design` 에 넣을 Figma 노드 링크. 파일 주소는 코드에서 여기 한 곳에만 둔다 — 원본은 루트 `CLAUDE.md` 「Figma 파일」.
 * 노드 id 는 `3558:50376`·`3558-50376` 어느 쪽으로 넘겨도 된다.
 */
const FIGMA_FILE = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App'

export const figmaNode = (id: string) => `${FIGMA_FILE}?node-id=${id.replace(':', '-')}`
