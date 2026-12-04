import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import type { SkeletonRadioSize } from '../_SkeletonRadio'
import { Radio } from './Radio'

const SELECTED = [false, true] as const
const STATES = ['default', 'pressed', 'disabled'] as const
const SIZES: SkeletonRadioSize[] = ['lg', 'md', 'sm']

/** 지금 보이는 글리프 이름 (`display: none` 이 아닌 것). */
const visibleGlyph = (root: Element) =>
  Array.from(root.querySelectorAll<SVGElement>('[data-glyph]'))
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => el.dataset.glyph)

const meta = {
  title: 'Components/SelectControl/Radio',
  component: Radio,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=2391-342',
    },
  },
  args: {
    size: 'md',
    label: 'label',
    defaultSelected: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    label: { control: 'text' },
    selected: { control: 'boolean' },
    defaultSelected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

/** 레이블을 누르면 선택되고 아이콘이 `radio-button-checked` 로 바뀐다. 라디오는 다시 눌러도 풀리지 않는다. */
export const Default: Story = {
  args: { onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('radio', { name: 'label' })
    await expect(input).not.toBeChecked()
    await expect(visibleGlyph(canvasElement)).toEqual(['radio-button'])
    await userEvent.click(canvas.getByText('label'))
    await expect(input).toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true)
    await expect(visibleGlyph(canvasElement)).toEqual(['radio-button-checked'])
    await userEvent.click(canvas.getByText('label'))
    await expect(input).toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenCalledTimes(1)
  },
}

/** Figma `selected=true`. */
export const Selected: Story = {
  args: { defaultSelected: true },
}

/** 눌림은 CSS `:active` 가 처리한다. 이 스토리는 `data-state="pressed"` 로 눌린 모양을 고정해서 보여준다. */
export const Pressed: Story = {
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      {SELECTED.map((selected) => (
        <Radio key={String(selected)} {...args} defaultSelected={selected} data-state="pressed" />
      ))}
    </div>
  ),
}

/** 비활성 라디오는 눌러도 선택되지 않는다. */
export const Disabled: Story = {
  args: { disabled: true, onSelectedChange: fn() },
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      {SELECTED.map((selected) => (
        <Radio key={String(selected)} {...args} defaultSelected={selected} />
      ))}
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const inputs = within(canvasElement).getAllByRole<HTMLInputElement>('radio')
    for (const input of inputs) {
      const before = input.checked
      await expect(input).toBeDisabled()
      await userEvent.click(input)
      // 레이블 클릭은 브라우저 기본 동작(label.click())으로 확인한다 — user-event 는 레이블을 누르면 연결된 input 이
      // 비활성이어도 값을 바꿔 버려서, 실제 브라우저(비활성이면 무시)와 다르게 동작한다.
      input.closest('label')!.click()
      await expect(input.checked).toBe(before)
    }
    await expect(args.onSelectedChange).not.toHaveBeenCalled()
  },
}

/** Figma 셋과 같은 순서(lg → sm)로 모든 size 를 가로로 늘어놓는다. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-global-spacing-16">
      {SIZES.map((size) => (
        <Radio key={size} {...args} size={size} />
      ))}
    </div>
  ),
}

/**
 * 사용 예시 — Figma variant 가 아니라 동작 확인용이다. 같은 `name` 을 준 라디오 3개는 한 그룹이 되어,
 * 하나를 고르면 나머지가 풀린다. 비제어라 React 상태 없이 브라우저가 그룹을 관리하고, 아이콘은 input 상태를 따라간다.
 */
export const Group: Story = {
  args: { onSelectedChange: fn() },
  render: (args) => (
    <div role="radiogroup" aria-label="결제 수단" className="flex flex-col gap-global-spacing-12">
      <Radio {...args} name="story-radio-group" value="card" label="카드" defaultSelected />
      <Radio {...args} name="story-radio-group" value="cash" label="현금" />
      <Radio {...args} name="story-radio-group" value="point" label="포인트" />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const [card, cash, point] = ['카드', '현금', '포인트'].map((name) => canvas.getByRole('radio', { name }))
    const glyphOf = (input: HTMLElement) => visibleGlyph(input.closest('label')!)
    await expect(card).toBeChecked()

    await userEvent.click(canvas.getByText('현금'))
    await expect(cash).toBeChecked()
    await expect(card).not.toBeChecked()
    await expect(point).not.toBeChecked()
    await expect(glyphOf(card)).toEqual(['radio-button'])
    await expect(glyphOf(cash)).toEqual(['radio-button-checked'])

    await userEvent.click(canvas.getByText('포인트'))
    await expect(point).toBeChecked()
    await expect(cash).not.toBeChecked()
    await expect(glyphOf(cash)).toEqual(['radio-button'])
    await expect(glyphOf(point)).toEqual(['radio-button-checked'])
    // 풀린 쪽에는 change 이벤트가 오지 않으므로 콜백은 고른 쪽에서만 `true` 로 두 번 불린다.
    await expect(args.onSelectedChange).toHaveBeenCalledTimes(2)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true)
  },
}

/** Figma 컴포넌트 셋 배치(selected 행, state 열)를 그대로 옮긴 비교용 스토리. */
export const AllStates: Story = {
  render: (args) => (
    <div className="grid w-fit grid-cols-3 gap-global-spacing-16">
      {SELECTED.flatMap((selected) =>
        STATES.map((state) => (
          <Radio
            key={`${selected}-${state}`}
            {...args}
            defaultSelected={selected}
            disabled={state === 'disabled'}
            data-state={state === 'pressed' ? 'pressed' : undefined}
          />
        )),
      )}
    </div>
  ),
}

/**
 * 8개 모드를 각각 `data-theme` 래퍼로 감싸 selected × state 를 보여준다. 래퍼 배경은 모드를 따라가는 면 토큰이다.
 * 글자·아이콘은 `interactive/ghost/inner/*` 라 모드를 따라 바뀐다.
 */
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
          <div className="grid w-fit grid-cols-3 gap-global-spacing-16">
            {SELECTED.flatMap((selected) =>
              STATES.map((state) => (
                <Radio
                  key={`${selected}-${state}`}
                  {...args}
                  defaultSelected={selected}
                  disabled={state === 'disabled'}
                  data-state={state === 'pressed' ? 'pressed' : undefined}
                />
              )),
            )}
          </div>
        </section>
      ))}
    </div>
  ),
}
