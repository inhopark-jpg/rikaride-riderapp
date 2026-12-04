import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import type { SkeletonCheckboxSize } from '../_SkeletonCheckbox'
import { Checkbox } from './Checkbox'
import type { CheckboxSelected } from './types'

const SELECTED: CheckboxSelected[] = [false, true, 'indeterminate']
const STATES = ['default', 'pressed', 'disabled'] as const
const SIZES: SkeletonCheckboxSize[] = ['lg', 'md', 'sm']

/** 지금 보이는 글리프 이름 (`display: none` 이 아닌 것). */
const visibleGlyph = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGElement>('[data-glyph]'))
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => el.dataset.glyph)

const meta = {
  title: 'Components/SelectControl/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=2390-478',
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
    selected: { control: 'inline-radio', options: SELECTED },
    defaultSelected: { control: 'inline-radio', options: SELECTED },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

/** 레이블을 누를 때마다 선택이 바뀌고, 아이콘이 `checkbox` ↔ `checkbox-checked` 로 바뀐다. */
export const Default: Story = {
  args: { onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('checkbox', { name: 'label' })
    await expect(input).not.toBeChecked()
    await expect(visibleGlyph(canvasElement)).toEqual(['checkbox'])
    await userEvent.click(canvas.getByText('label'))
    await expect(input).toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true)
    await expect(visibleGlyph(canvasElement)).toEqual(['checkbox-checked'])
    await userEvent.click(canvas.getByText('label'))
    await expect(input).not.toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(false)
    await expect(visibleGlyph(canvasElement)).toEqual(['checkbox'])
  },
}

/** Figma `selected=true`. */
export const Selected: Story = {
  args: { defaultSelected: true },
}

/** Figma `selected=indeterminate`. 누르면 `true` 가 된다 (브라우저 기본 동작). */
export const Indeterminate: Story = {
  args: { defaultSelected: 'indeterminate', onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('checkbox', { name: 'label' })
    await expect(input).toBePartiallyChecked()
    await expect(visibleGlyph(canvasElement)).toEqual(['checkbox-indeterminate'])
    await userEvent.click(canvas.getByText('label'))
    await expect(input).toBeChecked()
    await expect(input).not.toBePartiallyChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true)
    await expect(visibleGlyph(canvasElement)).toEqual(['checkbox-checked'])
  },
}

/** 눌림은 CSS `:active` 가 처리한다. 이 스토리는 `data-state="pressed"` 로 눌린 모양을 고정해서 보여준다. */
export const Pressed: Story = {
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      {SELECTED.map((selected) => (
        <Checkbox key={String(selected)} {...args} defaultSelected={selected} data-state="pressed" />
      ))}
    </div>
  ),
}

/** 비활성 체크박스는 눌러도 값이 바뀌지 않는다. */
export const Disabled: Story = {
  args: { disabled: true, onSelectedChange: fn() },
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      {SELECTED.map((selected) => (
        <Checkbox key={String(selected)} {...args} defaultSelected={selected} />
      ))}
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const inputs = within(canvasElement).getAllByRole<HTMLInputElement>('checkbox')
    for (const input of inputs) {
      const before = { checked: input.checked, indeterminate: input.indeterminate }
      await expect(input).toBeDisabled()
      await userEvent.click(input)
      // 레이블 클릭은 브라우저 기본 동작(label.click())으로 확인한다 — user-event 는 레이블을 누르면 연결된 input 이
      // 비활성이어도 값을 바꿔 버려서, 실제 브라우저(비활성이면 무시)와 다르게 동작한다.
      input.closest('label')!.click()
      await expect({ checked: input.checked, indeterminate: input.indeterminate }).toEqual(before)
    }
    await expect(args.onSelectedChange).not.toHaveBeenCalled()
  },
}

/** Figma 셋과 같은 순서(lg → sm)로 모든 size 를 가로로 늘어놓는다. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-global-spacing-16">
      {SIZES.map((size) => (
        <Checkbox key={size} {...args} size={size} />
      ))}
    </div>
  ),
}

/** Figma 컴포넌트 셋 배치(selected 행, state 열)를 그대로 옮긴 비교용 스토리. */
export const AllStates: Story = {
  render: (args) => (
    <div className="grid w-fit grid-cols-3 gap-global-spacing-16">
      {SELECTED.flatMap((selected) =>
        STATES.map((state) => (
          <Checkbox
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
                <Checkbox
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
