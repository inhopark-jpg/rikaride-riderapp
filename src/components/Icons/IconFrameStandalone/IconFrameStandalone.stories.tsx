import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { IconFrameStandalone } from './IconFrameStandalone'
import type { IconFrameStandaloneSize } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

const SIZES: IconFrameStandaloneSize[] = [
  'size-1',
  'size-2',
  'size-3',
  'size-4',
  'size-5',
  'size-6',
  'size-7',
  'size-8',
  'size-9',
]

const meta = {
  title: 'Components/Icons/Icon Frame/IconFrameStandalone',
  component: IconFrameStandalone,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('118-745'),
    },
  },
  decorators: [withIconPicker],
  args: {
    ...iconPickerArgs,
    icon: null,
    size: 'size-4',
  },
  argTypes: {
    ...iconPickerArgTypes,
    size: { control: 'select', options: SIZES },
  },
} satisfies Meta<ComponentProps<typeof IconFrameStandalone> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * `size-1`~`size-9` 를 나란히 둔다. 짝 텍스트가 없으므로 프레임 높이는 `--spacing-icon-lh-standalone`,
 * icon-wrap 은 `--spacing-icon-standalone` 정사각형이어야 한다.
 */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-global-spacing-16">
      {SIZES.map((size) => (
        <div key={size} data-step={size} className="flex flex-col items-center gap-global-spacing-4">
          <IconFrameStandalone {...args} size={size} />
          <span className="text-style-body-regular-b6">{size}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll<HTMLElement>('[data-step]')
    await expect(rows.length).toBe(SIZES.length)
    let previous = Infinity
    for (const row of rows) {
      const frame = row.querySelector<HTMLElement>('[data-slot="icon-frame"]')!
      const wrap = row.querySelector<HTMLElement>('[data-slot="icon-wrap"]')!
      const style = getComputedStyle(frame)
      const lineHeight = parseFloat(style.getPropertyValue('--spacing-icon-lh-standalone'))
      const iconSize = parseFloat(style.getPropertyValue('--spacing-icon-standalone'))
      await expect(frame.getBoundingClientRect().height).toBeCloseTo(lineHeight, 1)
      await expect(wrap.getBoundingClientRect().width).toBeCloseTo(iconSize, 1)
      await expect(wrap.getBoundingClientRect().height).toBeCloseTo(iconSize, 1)
      // 숫자가 커질수록 작아진다.
      await expect(iconSize).toBeLessThan(previous)
      previous = iconSize
    }
  },
}
