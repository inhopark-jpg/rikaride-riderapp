import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { IconFrameDisplay } from './IconFrameDisplay'
import type { IconFrameDisplaySize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/** display Text Style 스텝 ↔ icon-frame 모드. display 는 bold 하나뿐이다 (text-style-rule.md §3). */
const STEPS: Array<{ size: IconFrameDisplaySize; label: string; textStyle: string }> = [
  { size: 'size-1', label: 'display/bold/d1', textStyle: 'text-style-display-bold-d1' },
  { size: 'size-2', label: 'display/bold/d2', textStyle: 'text-style-display-bold-d2' },
  { size: 'size-3', label: 'display/bold/d3', textStyle: 'text-style-display-bold-d3' },
  { size: 'size-4', label: 'display/bold/d4', textStyle: 'text-style-display-bold-d4' },
  { size: 'size-5', label: 'display/bold/d5', textStyle: 'text-style-display-bold-d5' },
  { size: 'size-6', label: 'display/bold/d6', textStyle: 'text-style-display-bold-d6' },
  { size: 'size-7', label: 'display/bold/d7', textStyle: 'text-style-display-bold-d7' },
  { size: 'size-8', label: 'display/bold/d8', textStyle: 'text-style-display-bold-d8' },
  { size: 'size-9', label: 'display/bold/d9', textStyle: 'text-style-display-bold-d9' },
]

/** 프레임 높이 = 짝 텍스트 줄높이, icon-wrap = `--spacing-icon-display` 정사각형인지 행마다 확인한다. */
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
    const iconSize = parseFloat(getComputedStyle(frame).getPropertyValue('--spacing-icon-display'))
    await expect(wrap.getBoundingClientRect().width).toBeCloseTo(iconSize, 1)
    await expect(wrap.getBoundingClientRect().height).toBeCloseTo(iconSize, 1)
  }
}

const meta = {
  title: 'Components/Icons/Icon Frame/IconFrameDisplay',
  component: IconFrameDisplay,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('118-445'),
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
} satisfies Meta<ComponentProps<typeof IconFrameDisplay> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** display 텍스트 d1~d9 옆에 같은 스텝의 `size-N` 프레임을 둔다. 프레임 높이가 텍스트 줄높이와 같아야 한다. */
export const Steps: Story = {
  render: (args) => (
    <div className="flex flex-col gap-global-spacing-12">
      {STEPS.map(({ size, label, textStyle }) => (
        <div key={size} data-step={size} className="flex items-start gap-global-spacing-4">
          <IconFrameDisplay {...args} size={size} />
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
