import type { Meta, StoryObj } from '@storybook/react'
import { glyphArgType } from '../../../../.storybook/icon-picker'
import { _SkeletonCheckbox } from './_SkeletonCheckbox'
import type { SkeletonCheckboxSize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/**
 * Figma 스켈레톤이 형태가 보이도록 칠해 둔 자리표시 글자색(`inner/neutral/default/base`)을 토큰 유틸로 옮긴 것이다.
 * 스켈레톤 자신의 색이 아니라 스토리가 입힌 skin 이다.
 */
const PLACEHOLDER_SKIN = 'text-inner-neutral-default-base'

const SIZES: SkeletonCheckboxSize[] = ['lg', 'md', 'sm']

const meta = {
  title: 'Components/SelectControl/_SkeletonCheckbox',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _SkeletonCheckbox,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('2390-393'),
    },
  },
  args: {
    size: 'lg',
    label: 'label',
    icon: 'checkbox',
    className: PLACEHOLDER_SKIN,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    label: { control: 'text' },
    icon: glyphArgType,
    className: { control: 'text' },
  },
} satisfies Meta<typeof _SkeletonCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma 셋과 같은 순서(lg → sm)로 모든 size 를 가로로 늘어놓는다. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-global-spacing-16">
      {SIZES.map((size) => (
        <_SkeletonCheckbox key={size} {...args} size={size} />
      ))}
    </div>
  ),
}
