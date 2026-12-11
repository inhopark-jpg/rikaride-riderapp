import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { BtnGhost } from '@/components/Button/BtnGhost'
import { BtnOutline } from '@/components/Button/BtnOutline'
import { Glyph } from '@/components/Icons/Glyph'
import { PatternBadgeNotificationCounter } from './PatternBadgeNotificationCounter'
import type { PatternBadgeNotificationCounterPosition } from './types'
import { figmaNode } from '../../../../.storybook/story-helpers'

const POSITIONS: PatternBadgeNotificationCounterPosition[] = ['top', 'bottom']

/** 48 틀이 보이도록 뒤에 까는 면. 실제로는 아이콘 버튼 위에 겹쳐 쓴다. */
const FRAME = 'bg-surface-neutral-default-low'

const meta = {
  title: 'Components/Badge/PatternBadgeNotificationCounter',
  component: PatternBadgeNotificationCounter,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: figmaNode('289-1969'),
    },
  },
  args: {
    position: 'top',
    showCounter: false,
    className: FRAME,
  },
  argTypes: {
    position: { control: 'inline-radio', options: POSITIONS },
    showCounter: { control: 'boolean' },
    count: { control: 'number', if: { arg: 'showCounter' } },
    className: { control: 'text' },
  },
} satisfies Meta<typeof PatternBadgeNotificationCounter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma 셋과 같은 4가지 — position × show-counter. */
export const Variants: Story = {
  render: () => (
    <div className="grid w-fit grid-cols-2 gap-global-spacing-16">
      {POSITIONS.map((position) => (
        <PatternBadgeNotificationCounter key={`${position}-dot`} className={FRAME} position={position} />
      ))}
      {POSITIONS.map((position) => (
        <PatternBadgeNotificationCounter
          key={`${position}-counter`}
          className={FRAME}
          position={position}
          showCounter
          count={1}
        />
      ))}
    </div>
  ),
}

const COUNTS = [1, 99, 100, 1000] as const
const EXPECTED = ['1', '99', '99+', '99+'] as const

/** 숫자 규칙 — 1~99 는 그대로, 100 부터는 `99+`. */
export const CountRule: Story = {
  render: () => (
    <div className="flex gap-global-spacing-16">
      {COUNTS.map((count) => (
        <PatternBadgeNotificationCounter
          key={count}
          data-testid={`counter-${count}`}
          className={FRAME}
          showCounter
          count={count}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const [i, count] of COUNTS.entries()) {
      await expect(canvas.getByTestId(`counter-${count}`)).toHaveTextContent(new RegExp(`^${EXPECTED[i].replace('+', '\\+')}$`))
    }
  },
}

/**
 * 아이콘 버튼 위에 얹은 모습 — Figma "알림 유무 표시 예시" 의 알림(종) 줄이다.
 * 왼쪽부터 숫자 `1`, 숫자 `99+`(개수 100 이상), 숫자 없는 점이다. 앞의 둘은 `btn-outline`, 마지막은 `btn-ghost` 위에 얹었다.
 *
 * 버튼과 같은 자리에 겹치려면 배지 루트에 `absolute inset-0` 를 주고 버튼 **뒤**에 둔다.
 * 배지는 클릭을 받지 않아서 아래 버튼이 그대로 눌린다.
 */
export const OnButtons: Story = {
  render: () => (
    <div className="flex gap-global-spacing-10">
      <span className="relative inline-flex">
        <BtnOutline leadingIcon={<Glyph name="notification" />} aria-label="알림" />
        <PatternBadgeNotificationCounter className="absolute inset-0" data-testid="badge-1" showCounter count={1} />
      </span>
      <span className="relative inline-flex">
        <BtnOutline leadingIcon={<Glyph name="notification" />} aria-label="알림" />
        <PatternBadgeNotificationCounter
          className="absolute inset-0"
          data-testid="badge-99-plus"
          showCounter
          count={100}
        />
      </span>
      <span className="relative inline-flex">
        <BtnGhost leadingIcon={<Glyph name="notification" />} aria-label="알림" />
        <PatternBadgeNotificationCounter className="absolute inset-0" data-testid="badge-dot" />
      </span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const cases = [
      { testId: 'badge-1', text: /^1$/ },
      { testId: 'badge-99-plus', text: /^99\+$/ },
      { testId: 'badge-dot', text: /^$/ },
    ]
    for (const { testId, text } of cases) {
      const badge = canvas.getByTestId(testId)
      await expect(badge).toHaveTextContent(text)
      // 배지가 버튼 위에 얹혔는지, 클릭을 가리지 않는지 — 점·숫자 한가운데에서 맨 위에 걸리는 것이 같은 칸의 버튼이어야 한다.
      const button = within(badge.parentElement as HTMLElement).getByRole('button')
      const pill = (badge.querySelector('[data-slot="badge-wrap"] > *') as HTMLElement).getBoundingClientRect()
      const hit = canvasElement.ownerDocument.elementFromPoint(pill.left + pill.width / 2, pill.top + pill.height / 2)
      await expect(button.contains(hit)).toBe(true)
    }
  },
}
