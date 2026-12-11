import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { IconFrameBody } from './IconFrameBody'
import type { IconFrameBodySize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/** body Text Style 스텝 ↔ icon-frame 모드. 클래스는 Tailwind 가 찾을 수 있게 완성된 문자열로 둔다. */
const STEPS: Array<{ size: IconFrameBodySize; label: string; textStyle: string }> = [
  { size: 'size-1', label: 'body/medium/b1', textStyle: 'text-style-body-medium-b1' },
  { size: 'size-2', label: 'body/medium/b2', textStyle: 'text-style-body-medium-b2' },
  { size: 'size-3', label: 'body/medium/b3', textStyle: 'text-style-body-medium-b3' },
  { size: 'size-4', label: 'body/medium/b4', textStyle: 'text-style-body-medium-b4' },
  { size: 'size-5', label: 'body/medium/b5', textStyle: 'text-style-body-medium-b5' },
  { size: 'size-6', label: 'body/medium/b6', textStyle: 'text-style-body-medium-b6' },
]

/** 프레임 높이 = 짝 텍스트 줄높이, icon-wrap = `--spacing-icon-body` 정사각형인지 행마다 확인한다. */
async function expectFramesMatchText(canvasElement: HTMLElement) {
  const rows = canvasElement.querySelectorAll<HTMLElement>('[data-step]')
  await expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) {
    const frame = row.querySelector<HTMLElement>('[data-slot="icon-frame"]')!
    const wrap = row.querySelector<HTMLElement>('[data-slot="icon-wrap"]')!
    const text = row.querySelector<HTMLElement>('[data-slot="pair-text"]')!
    const frameHeight = frame.getBoundingClientRect().height
    await expect(frameHeight).toBeCloseTo(text.getBoundingClientRect().height, 1)
    await expect(frameHeight).toBeCloseTo(parseFloat(getComputedStyle(text).lineHeight), 1)
    const iconSize = parseFloat(getComputedStyle(frame).getPropertyValue('--spacing-icon-body'))
    await expect(wrap.getBoundingClientRect().width).toBeCloseTo(iconSize, 1)
    await expect(wrap.getBoundingClientRect().height).toBeCloseTo(iconSize, 1)
  }
}

const meta = {
  title: 'Components/Icons/Icon Frame/IconFrameBody',
  component: IconFrameBody,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('150-855'),
    },
  },
  decorators: [withIconPicker],
  args: {
    ...iconPickerArgs,
    icon: null,
    size: 'size-3',
  },
  argTypes: {
    ...iconPickerArgTypes,
    size: { control: 'select', options: STEPS.map((step) => step.size) },
  },
} satisfies Meta<ComponentProps<typeof IconFrameBody> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** body 텍스트 b1~b6 옆에 같은 스텝의 `size-N` 프레임을 둔다. 프레임 높이가 텍스트 줄높이와 같아야 한다. */
export const Steps: Story = {
  render: (args) => (
    <div className="flex flex-col gap-global-spacing-12">
      {STEPS.map(({ size, label, textStyle }) => (
        <div key={size} data-step={size} className="flex items-start gap-global-spacing-4">
          <IconFrameBody {...args} size={size} />
          <span data-slot="pair-text" className={textStyle}>
            {label} · {size}
          </span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectFramesMatchText(canvasElement)
  },
}

/**
 * `size` 를 주지 않으면 바깥 `data-icon-scale` 을 물려받는다 — 버튼 스켈레톤이 루트에 모드를 거는 방식.
 * 바깥이 `size-5` 이므로 b5 텍스트와 높이가 같아야 한다.
 */
export const InheritedScale: Story = {
  args: { size: undefined },
  render: (args) => (
    <div data-icon-scale="size-5">
      <div data-step="inherited" className="flex items-start gap-global-spacing-4">
        <IconFrameBody {...args} />
        <span data-slot="pair-text" className="text-style-body-medium-b5">
          body/medium/b5 · 바깥 size-5 상속
        </span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const frame = within(canvasElement).getByText(/상속/).parentElement!.querySelector('[data-slot="icon-frame"]')!
    await expect(frame).not.toHaveAttribute('data-icon-scale')
    await expectFramesMatchText(canvasElement)
  },
}
