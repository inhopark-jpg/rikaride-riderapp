import type { Meta, StoryObj } from '@storybook/react'
import { THEMES } from '../../../../.storybook/story-helpers'
import { glyphArgType } from '../../../../.storybook/icon-picker'
import type { SkeletonBadgePillSize } from '../_SkeletonBadgePill'
import { BadgePill } from './BadgePill'
import type { BadgePillType } from './types'

const TYPES: BadgePillType[] = ['brand', 'info', 'warning', 'error', 'success']
/** Figma 셋의 열 순서(xl → xs). */
const SIZES: SkeletonBadgePillSize[] = ['xl', 'lg', 'md', 'sm', 'xs']

const meta = {
  title: 'Components/Badge/BadgePill',
  component: BadgePill,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=530-3104',
    },
  },
  args: {
    size: 'md',
    type: 'brand',
    mainText: 'text',
    leadingIcon: 'sprout',
    showLeadingIcon: true,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    type: { control: 'inline-radio', options: TYPES },
    mainText: { control: 'text' },
    leadingIcon: glyphArgType,
    showLeadingIcon: { control: 'boolean' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof BadgePill>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma 셋과 같은 배치 — 행은 type, 열은 size(xl → xs). */
export const Variants: Story = {
  render: (args) => (
    <div className="grid w-fit grid-cols-5 items-center justify-items-center gap-global-spacing-16 bg-surface-neutral-default-base p-global-spacing-16">
      {TYPES.flatMap((type) => SIZES.map((size) => <BadgePill key={`${type}-${size}`} {...args} type={type} size={size} />))}
    </div>
  ),
}

/** color-semantic 모드마다 같은 셋을 보여 준다. */
export const AllThemes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-global-spacing-16">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex flex-col gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-16 text-inner-neutral-default-base"
        >
          <h3 className="text-style-body-medium-b3">{theme}</h3>
          <div className="grid w-fit grid-cols-5 items-center justify-items-center gap-global-spacing-16">
            {TYPES.flatMap((type) =>
              SIZES.map((size) => <BadgePill key={`${type}-${size}`} {...args} type={type} size={size} />),
            )}
          </div>
        </section>
      ))}
    </div>
  ),
}
