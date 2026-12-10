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
