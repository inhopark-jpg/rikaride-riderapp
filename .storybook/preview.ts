import { createElement } from 'react'
import type { Preview } from '@storybook/react'
import '../src/index.css'
import { THEMES } from './story-helpers'

const preview: Preview = {
  // Every story gets a generated docs page.
  tags: ['autodocs'],
  parameters: {
    options: {
      // 사이드바 순서. Icons 는 쓰는 순서대로 — 프레임 → 컨테이너 → 아이콘 목록. 나머지는 기본(알파벳) 순서.
      storySort: { order: ['Components', ['*', 'Icons', ['Icon Frame', 'Contained Icon', 'Icon Library']]] },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'color-semantic 모드 (data-theme)',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: THEMES.map((value) => ({ value, title: value })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light-rikaride',
  },
  decorators: [
    // 모드는 html/body 가 아니라 스토리를 감싼 래퍼 div 에만 건다 (color-token-rule.md §10 — 서브트리 지역 오버라이드).
    // 래퍼 배경·글자색은 토큰 var() 라서 다크 모드에서도 스토리가 보인다.
    (Story, context) =>
      createElement(
        'div',
        {
          'data-theme': context.globals.theme ?? THEMES[0],
          style: {
            backgroundColor: 'var(--color-surface-neutral-default-base)',
            color: 'var(--color-inner-neutral-default-base)',
            // 여백이 없으면 배경이 컴포넌트에 딱 붙어서 면 끝이 잘린 것처럼 보인다.
            padding: 'var(--spacing-global-spacing-16)',
          },
        },
        createElement(Story),
      ),
  ],
}

export default preview
