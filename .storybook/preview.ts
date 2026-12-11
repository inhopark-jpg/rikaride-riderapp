import { createElement } from 'react'
import { MotionConfig } from 'motion/react'
import type { Preview } from '@storybook/react'
import { motionCssVariables } from '../src/lib/motion'
import '../src/index.css'
import { THEMES } from './story-helpers'
import { withStoryNote } from './story-note'

const preview: Preview = {
  // Every story gets a generated docs page.
  tags: ['autodocs'],
  parameters: {
    options: {
      // 사이드바 순서. Foundations 가 맨 위이고 그 안은 Figma 페이지 순서(Colors → Typography → Effects → Motion).
      // Colors 안은 semantic → 원색 → gradient. Icons 는 쓰는 순서대로 — 프레임 → 컨테이너 → 아이콘 목록. 나머지는 기본(알파벳) 순서.
      storySort: {
        order: [
          'Foundations',
          ['Colors', ['Semantic', 'Primitive', 'Gradient'], 'Typography', 'Effects', 'Motion'],
          'Components',
          ['*', 'Icons', ['Icon Frame', 'Contained Icon', 'Icon Library']],
        ],
      },
    },
    // Actions 패널 기록을 끈다. 클릭 기록은 넘겨받은 클릭 이벤트(버튼 요소 포함)를 통째로 직렬화해서 화면을 멈추게 한다 —
    // Docs 페이지에서 뗄 때 약 0.5초 멈춰 눌림색 모션이 즉시처럼 보였다. 호출 검사는 play 함수의 `fn()` 이 그대로 한다.
    actions: { disable: true },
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
  // 배열 뒤쪽이 바깥을 감싼다 — 설명은 모드 래퍼 안에 들어가야 모드 색을 따른다.
  decorators: [
    // 스토리 단독 화면에 설명을 띄운다 (storybook-rule.md §4).
    withStoryNote,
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
            // CSS 로 거는 모션(눌림 색 등)이 쓰는 `--motion-*` 값. src/lib/motion.ts 에서 계산한다.
            ...motionCssVariables(),
          },
        },
        // 기기의 '동작 줄이기' 설정을 켠 사용자에게는 이동 모션을 끈다 — 컴포넌트마다 따로 처리하지 않는다.
        createElement(MotionConfig, { reducedMotion: 'user' }, createElement(Story)),
      ),
  ],
}

export default preview
