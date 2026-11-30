import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from '@storybook/test'
import { _PatternLoadingDotsLottie } from './_PatternLoadingDotsLottie'

const meta = {
  title: 'Components/Foundations/_PatternLoadingDotsLottie',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다. 스토리와 play 검사는 그대로 남는다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _PatternLoadingDotsLottie,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=169-3275',
    },
  },
  // 크기는 쓰는 쪽이 정한다 — 스토리는 버튼 안과 같은 높이 `size-16` 으로 보여준다
  args: { className: 'h-size-16' },
  argTypes: {
    className: { control: 'text' },
  },
} satisfies Meta<typeof _PatternLoadingDotsLottie>

export default meta
type Story = StoryObj<typeof meta>

/**
 * 점 색은 부모 글자색을 따른다. 밝은 배경 위에서는 Figma `color=black` 과 같다.
 * Lottie 가 그린 SVG 가 붙고 점 세 개의 fill 이 글자색과 같은지 검증한다.
 */
export const Default: Story = {
  render: (args) => (
    <div className="inline-flex bg-surface-neutral-default-base p-global-spacing-16 text-inner-neutral-default-base">
      <_PatternLoadingDotsLottie {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelector<HTMLElement>('[data-slot="loading-dots"]')
    await expect(dots).not.toBeNull()
    const paths = () => Array.from(dots!.querySelectorAll('svg path'))
    await waitFor(() => expect(paths()).toHaveLength(3))
    const textColor = getComputedStyle(dots!).color
    for (const path of paths()) {
      await expect(getComputedStyle(path).fill).toBe(textColor)
    }
  },
}

/** 어두운 면 위에서는 밝은 글자색을 주면 Figma `color=white` 와 같아진다. */
export const OnDarkSurface: Story = {
  render: (args) => (
    <div className="inline-flex bg-surface-neutral-inverse-base p-global-spacing-16 text-inner-neutral-inverse-base">
      <_PatternLoadingDotsLottie {...args} />
    </div>
  ),
}

/** 약한 글자색을 주면 Figma `color=gray` 처럼 시각적 위계를 낮춘다. */
export const Subtle: Story = {
  render: (args) => (
    <div className="inline-flex bg-surface-neutral-default-base p-global-spacing-16 text-inner-neutral-default-lower">
      <_PatternLoadingDotsLottie {...args} />
    </div>
  ),
}

/**
 * StrictMode 는 개발 모드에서 마운트 직후 effect 를 정리했다가 다시 실행한다. 정리에서 `destroy()` 를 하므로 SVG 는 하나만 남아
 * 점이 겹쳐 그려지지 않는다. Storybook 이 이미 마운트한 트리 안의 StrictMode 는 effect 를 다시 실행하지 않아서,
 * play 에서 별도 root 를 만들어 검증한다. 검증 전용이라 끝나면 root 를 내린다.
 */
export const InStrictMode: Story = {
  render: () => <div data-testid="strict-host" />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector<HTMLElement>('[data-testid="strict-host"]')
    await expect(host).not.toBeNull()
    const root = createRoot(host!)
    root.render(
      <StrictMode>
        <_PatternLoadingDotsLottie />
      </StrictMode>,
    )
    await waitFor(() => expect(host!.querySelectorAll('svg')).toHaveLength(1))
    await expect(host!.querySelectorAll('svg path')).toHaveLength(3)
    root.unmount()
  },
}
