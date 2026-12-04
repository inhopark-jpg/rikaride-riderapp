import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import { glyphArgType } from '../../../../.storybook/icon-picker'
import { PRESS_SCALE } from '@/lib/motion'
import { BtnGhost } from './BtnGhost'
import type { BtnGhostContent, BtnGhostOverlay, BtnGhostProps } from './types'

const CONTENTS: BtnGhostContent[] = ['default', 'brand', 'destructive']
const OVERLAYS: BtnGhostOverlay[] = ['none', 'default', 'light', 'brand']
const STATES = ['default', 'pressed', 'disabled', 'loading'] as const
const SIZES = ['xs', 'sm', 'md', 'lg'] as const

/** `overlay=brand` 면은 파괴적 버튼에 없다. */
const contentsFor = (overlay: BtnGhostOverlay | undefined) =>
  overlay === 'brand' ? CONTENTS.filter((c) => c !== 'destructive') : CONTENTS

/** 면이 있어도 `floating` 이 켜지면 `overlay` 는 `light` 로 정해진다. 스토리는 값을 조합해 쓰므로 유니온을 좁히지 않고 단언한다. */
const ghost = (props: Record<string, unknown>) => props as unknown as BtnGhostProps

/** 면(overlay)과 떠 있는(floating) 버튼은 뒤가 비쳐야 보인다. Figma 예시의 월페이퍼 대신 토큰 면을 깐다. */
const Backdrop: Decorator = (Story) => (
  <div className="w-fit bg-surface-neutral-default-lowest p-global-spacing-16">
    <Story />
  </div>
)

const meta = {
  title: 'Components/Button/BtnGhost',
  component: BtnGhost,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=259-9016',
    },
  },
  args: {
    content: 'default',
    floating: false,
    size: 'md',
    elementLayout: 'centered',
    loading: false,
    disabled: false,
    mainText: 'main text',
    subText: 'sub text',
    leadingIcon: 'sprout',
    trailingIcon: 'sprout',
    showLeadingIcon: true,
    showMainText: true,
    showSubText: true,
    showTrailingIcon: true,
    className: 'w-size-240',
  },
  argTypes: {
    content: { control: 'inline-radio', options: CONTENTS },
    floating: { control: 'boolean' },
    overlay: { control: 'inline-radio', options: OVERLAYS },
    size: { control: 'inline-radio', options: SIZES },
    elementLayout: { control: 'inline-radio', options: ['centered', 'spread-out'] },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    mainText: { control: 'text' },
    subText: { control: 'text' },
    leadingIcon: glyphArgType,
    trailingIcon: glyphArgType,
    showLeadingIcon: { control: 'boolean' },
    showMainText: { control: 'boolean' },
    showSubText: { control: 'boolean' },
    showTrailingIcon: { control: 'boolean' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof BtnGhost>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}

/** 글자와 아이콘이 브랜드 색이다. */
export const Brand: Story = {
  args: { content: 'brand' },
}

/** 로그아웃, 회원 탈퇴, 예약 취소 등 되돌릴 수 없는 파괴적인 액션. */
export const Destructive: Story = {
  args: { content: 'destructive' },
}

/** 같은 범위 안에서 CSS 색 표현을 계산된 색으로 풀어 본다. */
function resolveColor(scope: Element, value: string) {
  const probe = document.createElement('span')
  probe.style.color = value
  scope.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

/**
 * 눌림은 CSS `:active` 가 처리한다. 이 스토리는 `data-state="pressed"` 로 눌린 모양을 고정해서 보여준다 (왼쪽 기본, 오른쪽 눌림).
 * 면이 없는(`overlay=none`) 버튼은 면 대신 글자·아이콘 위에 `state/pressed/on-dark`(흰색 20%)를 덧칠해 글자가 연해진다.
 * 떠 있는(`floating`) 버튼은 눌리면 크기가 `PRESS_SCALE` 배로 줄어든다.
 */
export const Pressed: Story = {
  render: (args) => (
    <div className="flex gap-global-spacing-16">
      <BtnGhost {...args} data-check="default" />
      <BtnGhost {...args} data-state="pressed" data-check="pressed" />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    // 떠 있는 버튼만 눌린 모양이 `PRESS_SCALE` 배로 줄어든다.
    const pressedScale = getComputedStyle(canvasElement.querySelector<HTMLElement>('[data-check="pressed"]')!).scale
    await expect(pressedScale).toBe(args.floating ? String(PRESS_SCALE) : 'none')
    if ((args.overlay ?? 'none') !== 'none' || args.floating) return
    const overlay = resolveColor(canvasElement, 'var(--color-state-pressed-on-dark)')
    for (const which of ['default', 'pressed'] as const) {
      const button = canvasElement.querySelector<HTMLElement>(`[data-check="${which}"]`)!
      const main = button.querySelector<HTMLElement>('[data-slot="main-text"]')!
      // 아이콘: positive 덧칠 복사본(id 없는 두 번째 positive 모양)의 색
      const copy = button.querySelector<SVGElement>('[data-glyph] [style*="--glyph-positive-overlay"]')!
      // 면에는 아무것도 깔리지 않는다
      await expect(getComputedStyle(button).backgroundImage).toBe('none')
      if (which === 'pressed') {
        await expect(getComputedStyle(main).backgroundImage).toContain('linear-gradient')
        // 두 겹이라 값도 겹마다 하나씩 (`text, text`)
        await expect(getComputedStyle(main).backgroundClip).toMatch(/^text(, text)*$/)
        await expect(getComputedStyle(copy).fill).toBe(overlay)
      } else {
        await expect(getComputedStyle(main).backgroundImage).toBe('none')
        await expect(getComputedStyle(copy).fill).toBe('rgba(0, 0, 0, 0)')
      }
    }
  },
}

/** 비활성 버튼은 클릭이 전달되지 않는다. */
export const Disabled: Story = {
  args: { disabled: true, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toBeDisabled()
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/**
 * 로딩 표시. 로딩 중에는 버튼을 누를 수 없다 — 클릭(Enter·Space 포함)이 `onClick` 으로 가지 않고 form submit 도 일어나지 않는다.
 * 네이티브 `disabled` 는 쓰지 않아서 활성 색 그대로 보이고 `aria-busy` 만 붙는다.
 * 로딩을 표시할 때는 화면 전체 로딩 오버레이를 중복해서 띄우지 않는다.
 */
export const Loading: Story = {
  args: { loading: true, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    button.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** 지도·사진 위에 떠 있는 반투명 버튼. 면은 항상 `light` 이고 배경 블러와 그림자가 붙는다. 웹은 liquid-glass 없이 배경 블러로 근사한다(`liquid-glass=false` variant). */
export const Floating: Story = {
  args: { floating: true },
  decorators: [Backdrop],
}

/** `overlay` 값(`none`·`default`·`light`·`brand`)별로 나란히 보여준다. 파괴적 버튼에는 `brand` 면이 없다. */
export const Overlays: Story = {
  decorators: [Backdrop],
  render: (args) => (
    <div className="flex flex-col gap-global-spacing-16">
      {OVERLAYS.filter((o) => !(o === 'brand' && args.content === 'destructive')).map((overlay) => (
        <div key={overlay} className="flex items-center gap-global-spacing-16">
          <span className="w-size-80 text-style-body-medium-b3">{overlay}</span>
          <BtnGhost {...ghost({ ...args, overlay })} />
        </div>
      ))}
    </div>
  ),
}

/**
 * 별도 variant 가 아니다. width 를 hug 로 두고 leading icon 하나만 표시하면 아이콘 버튼처럼 쓸 수 있다.
 * `show*` 로 나머지 요소를 끄고 `className` 에 폭을 주지 않으면 폭이 min-width(= 높이)에 맞춰져 정사각형이 된다.
 * 텍스트가 없으니 `aria-label` 로 이름을 준다. 기본(`overlay=none`)은 면이 없어 아이콘만 보인다 — 컨트롤에서 `overlay` 를 고르면 버튼 모양이 드러난다.
 */
export const Hug: Story = {
  args: { showMainText: false, showSubText: false, showTrailingIcon: false, className: '' },
  render: (args) => (
    <div className="flex items-center gap-global-spacing-16">
      {SIZES.map((size) => (
        <BtnGhost key={size} {...args} size={size} aria-label={`sprout ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button')
    await expect(buttons).toHaveLength(SIZES.length)
    for (const button of buttons) {
      const { width, height } = button.getBoundingClientRect()
      await expect(width).toBeCloseTo(height, 1)
    }
  },
}

/**
 * Figma 컴포넌트 셋 배치처럼 `overlay` 값(행) × state(열)를 보여준다. 마지막 행은 떠 있는(floating) 버튼이다.
 * `content` 는 컨트롤로 고른다.
 */
export const AllStates: Story = {
  render: (args) => (
    <div className="flex w-fit flex-col gap-global-spacing-16">
      {[...OVERLAYS.filter((o) => !(o === 'brand' && args.content === 'destructive')), 'floating' as const].map((row) => (
        <div
          key={row}
          className={`grid grid-cols-4 gap-global-spacing-16 p-global-spacing-16 ${row === 'floating' ? 'bg-surface-neutral-default-lowest' : ''}`}
        >
          {STATES.map((state) => (
            <BtnGhost
              key={state}
              {...ghost({
                ...args,
                floating: row === 'floating',
                overlay: row === 'floating' ? 'light' : row,
                disabled: state === 'disabled',
                loading: state === 'loading',
                'data-state': state === 'pressed' ? 'pressed' : undefined,
              })}
            />
          ))}
        </div>
      ))}
    </div>
  ),
}

/**
 * Figma 의 "색상 모드별 적용 예시" 처럼 8개 모드를 각각 `data-theme` 래퍼로 감싸 content × state 를 보여준다.
 * 툴바의 Theme 선택과 무관하게 항상 8개 모드가 나온다. `overlay` 는 컨트롤로 고른다(면이 없으면 면 색 차이가 보이지 않는다).
 */
export const AllModes: Story = {
  args: { overlay: 'default' },
  render: (args) => (
    <div className="flex w-fit flex-col gap-global-spacing-16">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex flex-col gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-16 text-inner-neutral-default-base"
        >
          <h3 className="text-style-body-medium-b3">{theme}</h3>
          <div className="grid grid-cols-4 gap-global-spacing-16">
            {contentsFor(args.overlay).flatMap((content) =>
              STATES.map((state) => (
                <BtnGhost
                  key={`${content}-${state}`}
                  {...ghost({
                    ...args,
                    content,
                    disabled: state === 'disabled',
                    loading: state === 'loading',
                    'data-state': state === 'pressed' ? 'pressed' : undefined,
                  })}
                />
              )),
            )}
          </div>
        </section>
      ))}
    </div>
  ),
}
