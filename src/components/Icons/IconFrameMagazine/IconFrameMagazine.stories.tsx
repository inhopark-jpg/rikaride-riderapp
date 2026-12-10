import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { IconFrameMagazine } from './IconFrameMagazine'
import type { IconFrameMagazineSize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

/** magazine Text Style 스텝 ↔ icon-frame 모드. magazine 은 regular·bold 두 굵기이고, 굵기는 프레임 선택과 무관하다. */
const STEPS: Array<{ size: IconFrameMagazineSize; label: string; textStyle: string }> = [
  { size: 'size-1', label: 'magazine/regular/m1', textStyle: 'text-style-magazine-regular-m1' },
  { size: 'size-2', label: 'magazine/regular/m2', textStyle: 'text-style-magazine-regular-m2' },
  { size: 'size-3', label: 'magazine/regular/m3', textStyle: 'text-style-magazine-regular-m3' },
]

/** 프레임 높이 = 짝 텍스트 줄높이, icon-wrap = `--spacing-icon-magazine` 정사각형인지 행마다 확인한다. */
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
    const iconSize = parseFloat(getComputedStyle(frame).getPropertyValue('--spacing-icon-magazine'))
    await expect(iconSize).toBeGreaterThan(0)
    await expect(wrap.getBoundingClientRect().width).toBeCloseTo(iconSize, 1)
    await expect(wrap.getBoundingClientRect().height).toBeCloseTo(iconSize, 1)
  }
}

const meta = {
  title: 'Components/Icons/Icon Frame/IconFrameMagazine',
  component: IconFrameMagazine,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('150-981'),
    },
  },
  decorators: [withIconPicker],
  args: {
    ...iconPickerArgs,
    icon: null,
    size: 'size-2',
  },
  argTypes: {
    ...iconPickerArgTypes,
    size: { control: 'select', options: STEPS.map((step) => step.size) },
  },
} satisfies Meta<ComponentProps<typeof IconFrameMagazine> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** magazine 텍스트 m1~m3 옆에 같은 스텝의 `size-N` 프레임을 둔다. 프레임 높이가 텍스트 줄높이와 같아야 한다. */
export const Steps: Story = {
  render: (args) => (
    <div className="flex flex-col gap-global-spacing-12">
      {STEPS.map(({ size, label, textStyle }) => (
        <div key={size} data-step={size} className="flex items-start gap-global-spacing-4">
          <IconFrameMagazine {...args} size={size} />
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
