import type { Meta, StoryObj } from '@storybook/react'
import { glyphArgType } from '../../../../.storybook/icon-picker'
import { _SkeletonBadgePill } from './_SkeletonBadgePill'
import type { SkeletonBadgePillSize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/**
 * Figma 스켈레톤이 형태가 보이도록 칠해 둔 자리표시 색(`surface/neutral/default/base` · `inner/neutral/default/base`)을
 * 토큰 유틸로 옮긴 것이다. 스켈레톤 자신의 색이 아니라 스토리가 입힌 skin 이다.
 */
const PLACEHOLDER_SKIN = 'bg-surface-neutral-default-base text-inner-neutral-default-base'

const SIZES: SkeletonBadgePillSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const meta = {
  title: 'Components/Badge/_SkeletonBadgePill',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _SkeletonBadgePill,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('530-2744'),
    },
  },
  args: {
    size: 'md',
    mainText: 'text',
    leadingIcon: 'sprout',
    showLeadingIcon: true,
    className: PLACEHOLDER_SKIN,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    mainText: { control: 'text' },
    leadingIcon: glyphArgType,
    showLeadingIcon: { control: 'boolean' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof _SkeletonBadgePill>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma 셋과 같은 순서(xs → xl)로 모든 size 를 세로로 늘어놓는다. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-center gap-global-spacing-16 bg-surface-neutral-default-low p-global-spacing-16">
      {SIZES.map((size) => (
        <_SkeletonBadgePill key={size} {...args} size={size} />
      ))}
    </div>
  ),
}
