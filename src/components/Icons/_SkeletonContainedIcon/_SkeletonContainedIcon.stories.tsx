import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { _SkeletonContainedIcon } from './_SkeletonContainedIcon'
import { figmaNode } from '../../../../.storybook/story-helpers'

/**
 * Figma 스켈레톤이 형태가 보이도록 칠해 둔 자리표시 색(`surface/neutral/default/base` · `inner/neutral/default/base`)을
 * 토큰 유틸로 옮긴 것이다. 스켈레톤 자신의 색이 아니라 스토리가 입힌 skin 이다.
 */
const PLACEHOLDER_SKIN = 'bg-surface-neutral-default-base text-inner-neutral-default-base'

const meta = {
  title: 'Components/Icons/Contained Icon/_SkeletonContainedIcon',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다. 스토리와 play 검사는 그대로 남는다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _SkeletonContainedIcon,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('2574-128'),
    },
  },
  args: {
    ...iconPickerArgs,
    icon: null,
    className: PLACEHOLDER_SKIN,
  },
  argTypes: {
    ...iconPickerArgTypes,
    className: { control: 'text' },
  },
  decorators: [
    withIconPicker,
    // 자리표시 면이 흰색이라 스토리 배경과 구분되도록 한 단계 물러난 면 위에 둔다.
    (Story) => (
      <div className="w-fit bg-surface-neutral-default-lowest p-global-spacing-16">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<ComponentProps<typeof _SkeletonContainedIcon> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

/**
 * 형태 확인 — 원형 정사각형이고, 사방 padding 이 `--spacing-global-spacing-8`,
 * 안쪽 아이콘 프레임은 `size-4` 모드다.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>('[data-slot="icon-frame"]')!
    const root = frame.parentElement!
    const style = getComputedStyle(root)
    const box = root.getBoundingClientRect()
    await expect(frame).toHaveAttribute('data-icon-scale', 'size-4')
    await expect(box.width).toBeCloseTo(box.height, 1)
    await expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThanOrEqual(box.width / 2)
    const padding = parseFloat(style.getPropertyValue('--spacing-global-spacing-8'))
    await expect(parseFloat(style.paddingTop)).toBeCloseTo(padding, 1)
    await expect(parseFloat(style.paddingLeft)).toBeCloseTo(padding, 1)
    const iconSize = parseFloat(getComputedStyle(frame).getPropertyValue('--spacing-icon-standalone'))
    await expect(box.width).toBeCloseTo(iconSize + padding * 2, 1)
  },
}
