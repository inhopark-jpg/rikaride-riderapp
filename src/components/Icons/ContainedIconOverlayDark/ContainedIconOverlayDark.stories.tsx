import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { iconPickerArgTypes, iconPickerArgs, withIconPicker } from '../../../../.storybook/icon-picker'
import type { IconPickerArgs } from '../../../../.storybook/icon-picker'
import { THEMES } from '../../../../.storybook/story-helpers'
import { ContainedIconOverlayDark } from './ContainedIconOverlayDark'
import type { ContainedIconOverlayDarkType } from './types'

const TYPES: ContainedIconOverlayDarkType[] = ['brand', 'info', 'success', 'warning', 'error']

/** CSS 변수를 같은 모드 범위 안에서 실제 색으로 풀어 본다 (계산된 색과 같은 표기로 비교하기 위해). */
function resolveColor(scope: HTMLElement, variable: string) {
  const probe = document.createElement('span')
  probe.style.color = `var(${variable})`
  scope.appendChild(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

/** 각 컨테이너가 원형 정사각형이고, 면 = `surface/neutral/inverse/high`, 아이콘 = `inner/{type}/default/base` 인지 확인한다. */
async function expectSkins(scope: HTMLElement) {
  const items = scope.querySelectorAll<HTMLElement>('[data-type]')
  await expect(items.length).toBe(TYPES.length)
  for (const item of items) {
    const type = item.dataset.type
    const box = item.getBoundingClientRect()
    await expect(box.width).toBeCloseTo(box.height, 1)
    await expect(parseFloat(getComputedStyle(item).borderTopLeftRadius)).toBeGreaterThanOrEqual(box.width / 2)
    await expect(getComputedStyle(item).backgroundColor).toBe(resolveColor(item, '--color-surface-neutral-inverse-high'))
    await expect(getComputedStyle(item.querySelector('svg')!).color).toBe(resolveColor(item, `--color-inner-${type}-default-base`))
  }
}

const meta = {
  title: 'Components/Icons/Contained Icon/ContainedIconOverlayDark',
  component: ContainedIconOverlayDark,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=2075-15918',
    },
  },
  decorators: [withIconPicker],
  args: {
    type: 'brand',
    ...iconPickerArgs,
    icon: null,
  },
  argTypes: {
    type: { control: 'inline-radio', options: TYPES },
    ...iconPickerArgTypes,
  },
} satisfies Meta<ComponentProps<typeof ContainedIconOverlayDark> & IconPickerArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma 컴포넌트 셋의 5 variants. */
export const Types: Story = {
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      {TYPES.map((type) => (
        <ContainedIconOverlayDark key={type} {...args} type={type} data-type={type} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectSkins(canvasElement)
  },
}

/** 8개 모드를 각각 `data-theme` 래퍼로 감싸 5 types 를 보여준다. 모드마다 면·아이콘 색이 토큰 값과 같은지 확인한다. */
export const AllModes: Story = {
  render: (args) => (
    <div className="flex w-fit flex-col gap-global-spacing-16">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex flex-col gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-16 text-inner-neutral-default-base"
        >
          <h3 className="text-style-body-medium-b3">{theme}</h3>
          <div className="flex gap-global-spacing-16">
            {TYPES.map((type) => (
              <ContainedIconOverlayDark key={type} {...args} type={type} data-type={type} />
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sections = canvasElement.querySelectorAll<HTMLElement>('section[data-theme]')
    await expect(sections.length).toBe(THEMES.length)
    for (const section of sections) await expectSkins(section)
  },
}
