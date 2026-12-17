import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { Glyph } from '@/components/Icons/Glyph'
import { BtnPrimary } from '../BtnPrimary'
import { BtnSecondary } from '../BtnSecondary'
import { BtnLayout } from './BtnLayout'
import { figmaNode } from '../../../../.storybook/story-helpers'

/** 보여 주기용 버튼 내용. 컴포넌트 안에는 기본 버튼이 없다. */
const content = {
  mainText: 'main text',
  subText: 'sub text',
  leadingIcon: <Glyph name="sprout" />,
  trailingIcon: <Glyph name="sprout" />,
}

/**
 * Figma 기본 폭 500 에 해당하는 토큰이 없어서 토큰 두 개로 합성한다(240 × 2 + 20).
 * 폭은 컴포넌트가 정하지 않는다 — 쓰는 쪽이 정한다.
 */
const STORY_WIDTH = { width: 'calc(var(--spacing-global-size-240) * 2 + var(--spacing-global-spacing-20))' }

const meta = {
  title: 'Components/Button/BtnLayout',
  component: BtnLayout,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('554-4235'),
    },
  },
  args: {
    stackingDirection: 'vertical',
    style: STORY_WIDTH,
  },
  argTypes: {
    stackingDirection: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    children: { control: false },
  },
} satisfies Meta<typeof BtnLayout>

export default meta
type Story = StoryObj<typeof meta>

/** 세로 배치 — Figma 기본 구성(Primary 1개 + Secondary 2개). Primary 가 맨 위에 온다. */
export const Vertical: Story = {
  args: {
    stackingDirection: 'vertical',
    children: (
      <>
        <BtnPrimary {...content} />
        <BtnSecondary {...content} />
        <BtnSecondary {...content} />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const layout = canvasElement.querySelector<HTMLElement>('[data-stacking-direction]')!
    await expect(layout).toHaveAttribute('data-stacking-direction', 'vertical')
    const buttons = within(layout).getAllByRole('button')
    await expect(buttons).toHaveLength(3)
    const parent = layout.getBoundingClientRect()
    const rects = buttons.map((b) => b.getBoundingClientRect())
    // 위에서 아래로 쌓이고, 모두 컨테이너 폭을 채운다.
    for (let i = 1; i < rects.length; i++) {
      await expect(rects[i].top).toBeGreaterThan(rects[i - 1].bottom - 0.5)
      await expect(rects[i].left).toBeCloseTo(rects[0].left, 1)
    }
    for (const r of rects) await expect(r.width).toBeCloseTo(parent.width, 1)
    // 첫 버튼은 Primary(면이 채워진 버튼), 나머지는 Secondary(면이 투명한 버튼)다.
    const isTransparent = (el: HTMLElement) => /,\s*0\)$/.test(getComputedStyle(el).backgroundColor)
    await expect(isTransparent(buttons[0])).toBe(false)
    await expect(isTransparent(buttons[1])).toBe(true)
    await expect(isTransparent(buttons[2])).toBe(true)
  },
}

/** 가로 배치 — Figma 기본 구성(Secondary + Primary). Primary 가 오른쪽에 오고 두 버튼은 같은 폭을 나눠 가진다. */
export const Horizontal: Story = {
  args: {
    stackingDirection: 'horizontal',
    children: (
      <>
        <BtnSecondary {...content} />
        <BtnPrimary {...content} />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const layout = canvasElement.querySelector<HTMLElement>('[data-stacking-direction]')!
    await expect(layout).toHaveAttribute('data-stacking-direction', 'horizontal')
    const buttons = within(layout).getAllByRole('button')
    await expect(buttons).toHaveLength(2)
    const [left, right] = buttons.map((b) => b.getBoundingClientRect())
    // 왼쪽(Secondary) → 오른쪽(Primary) 순서, 같은 줄, 같은 폭.
    const isTransparent = (el: HTMLElement) => /,\s*0\)$/.test(getComputedStyle(el).backgroundColor)
    await expect(isTransparent(buttons[0])).toBe(true)
    await expect(isTransparent(buttons[1])).toBe(false)
    await expect(right.left).toBeGreaterThan(left.right - 0.5)
    await expect(right.top).toBeCloseTo(left.top, 1)
    await expect(left.width).toBeCloseTo(right.width, 1)
  },
}
