import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, waitFor, within } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import { Switch } from './Switch'

const STATES = ['default', 'pressed', 'disabled'] as const

const meta = {
  title: 'Components/SelectControl/Switch',
  component: Switch,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=2385-509',
    },
  },
  args: {
    defaultSelected: false,
    disabled: false,
    'aria-label': '스위치',
  },
  argTypes: {
    selected: { control: 'boolean' },
    defaultSelected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** 누를 때마다 켜짐·꺼짐이 바뀌고 knob 이 반대쪽 끝으로 간다. */
export const Default: Story = {
  args: { onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch')
    const knob = control.querySelector<HTMLElement>('[data-slot="knob"]')!
    await expect(control).toHaveAttribute('aria-checked', 'false')
    const offX = knob.getBoundingClientRect().x
    await userEvent.click(control)
    await expect(control).toHaveAttribute('aria-checked', 'true')
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true)
    // knob 은 스프링으로 움직이므로 오른쪽 끝(트랙 오른쪽 - 안쪽 여백)에 닿을 때까지 기다린다.
    const padding = parseFloat(getComputedStyle(control).paddingRight)
    await waitFor(() => expect(knob.getBoundingClientRect().right).toBeCloseTo(control.getBoundingClientRect().right - padding, 0))
    await expect(knob.getBoundingClientRect().x).toBeGreaterThan(offX)
    await userEvent.click(control)
    await expect(control).toHaveAttribute('aria-checked', 'false')
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(false)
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
      <Switch {...args} defaultSelected={false} data-state="pressed" />
      <Switch {...args} defaultSelected data-state="pressed" />
    </div>
  ),
}

/** 비활성 스위치는 눌러도 값이 바뀌지 않는다. */
export const Disabled: Story = {
  args: { disabled: true, onSelectedChange: fn() },
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      <Switch {...args} defaultSelected={false} />
      <Switch {...args} defaultSelected />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const controls = within(canvasElement).getAllByRole('switch')
    for (const control of controls) {
      const before = control.getAttribute('aria-checked')
      await expect(control).toBeDisabled()
      await userEvent.click(control)
      await expect(control).toHaveAttribute('aria-checked', before!)
    }
    await expect(args.onSelectedChange).not.toHaveBeenCalled()
  },
}

/** Figma 컴포넌트 셋 배치(selected 행, state 열)를 그대로 옮긴 비교용 스토리. */
export const AllStates: Story = {
  render: (args) => (
    <div className="grid w-fit grid-cols-3 gap-global-spacing-16">
      {[false, true].flatMap((selected) =>
        STATES.map((state) => (
          <Switch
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
 * 켜짐 트랙과 knob 은 `fixed-*` 라 모드와 무관하게 같은 색이고, 꺼짐 트랙만 모드를 따라 뒤집힌다.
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
            {[false, true].flatMap((selected) =>
              STATES.map((state) => (
                <Switch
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
