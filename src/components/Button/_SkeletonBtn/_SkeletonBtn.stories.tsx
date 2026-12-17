import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { glyphArgType } from '../../../../.storybook/icon-picker'
import { _SkeletonBtn } from './_SkeletonBtn'
import type { SkeletonBtnElementLayout, SkeletonBtnSize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/**
 * Figma 스켈레톤이 형태가 보이도록 칠해 둔 자리표시 색(`surface/neutral/default/base` · `stroke/neutral/default/low` ·
 * `inner/neutral/default/base`·`lower`)을 토큰 유틸로 옮긴 것이다. 스켈레톤 자신의 색이 아니라 스토리가 입힌 skin 이다.
 */
const PLACEHOLDER_SKIN =
  'border border-solid border-stroke-neutral-default-low bg-surface-neutral-default-base text-inner-neutral-default-base'
const PLACEHOLDER_SUB_TEXT = 'text-inner-neutral-default-lower'

const SIZES: SkeletonBtnSize[] = ['xs', 'sm', 'md', 'lg']
const LAYOUTS: SkeletonBtnElementLayout[] = ['centered', 'spread-out']

const meta = {
  title: 'Components/Button/_SkeletonBtn',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다. 스토리와 play 검사는 그대로 남는다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _SkeletonBtn,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('118-1077'),
    },
  },
  args: {
    size: 'md',
    elementLayout: 'centered',
    loading: false,
    mainText: 'main text',
    subText: 'sub text',
    leadingIcon: 'sprout',
    trailingIcon: 'sprout',
    showLeadingIcon: true,
    showMainText: true,
    showSubText: true,
    showTrailingIcon: true,
    subTextClassName: PLACEHOLDER_SUB_TEXT,
    className: `w-global-size-240 ${PLACEHOLDER_SKIN}`,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    elementLayout: { control: 'inline-radio', options: LAYOUTS },
    loading: { control: 'boolean' },
    mainText: { control: 'text' },
    subText: { control: 'text' },
    leadingIcon: glyphArgType,
    trailingIcon: glyphArgType,
    showLeadingIcon: { control: 'boolean' },
    showMainText: { control: 'boolean' },
    showSubText: { control: 'boolean' },
    showTrailingIcon: { control: 'boolean' },
    subTextClassName: { control: 'text' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof _SkeletonBtn>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SpreadOut: Story = {
  args: { elementLayout: 'spread-out' },
}

/**
 * 로딩 중에도 내용은 자리를 유지하고 가운데에 로딩 점이 뜬다. 로딩 variant 는 centered 에만 정의되어 있다.
 * 로딩 중에는 클릭이 `onClick` 으로 가지 않는다.
 */
export const Loading: Story = {
  args: { loading: true, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Figma 컴포넌트 셋의 12 variants (size × element-layout, 로딩은 centered 만). */
export const AllVariants: Story = {
  render: (args) => (
    <div className="grid w-fit grid-cols-3 gap-global-spacing-16">
      {SIZES.flatMap((size) => [
        ...LAYOUTS.map((elementLayout) => (
          <_SkeletonBtn key={`${size}-${elementLayout}`} {...args} size={size} elementLayout={elementLayout} loading={false} />
        )),
        <_SkeletonBtn key={`${size}-loading`} {...args} size={size} elementLayout="centered" loading />,
      ])}
    </div>
  ),
}
