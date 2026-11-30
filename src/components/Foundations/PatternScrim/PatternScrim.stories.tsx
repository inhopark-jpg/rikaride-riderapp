import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, waitFor } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import { BtnPrimary } from '@/components/Button/BtnPrimary'
import { PatternScrim } from './PatternScrim'

/** 같은 범위 안에서 CSS 색 표현을 계산된 색으로 풀어 본다. */
function resolveColor(scope: Element, value: string) {
  const probe = document.createElement('span')
  probe.style.color = value
  scope.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

const pressBehind = fn()

/** 덮을 화면 — 스크림은 이 영역(`relative`)을 꽉 채운다. */
function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex w-fit flex-col gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-24 text-inner-neutral-default-base">
      <p className="text-style-body-regular-b3">스크림 아래의 화면</p>
      <BtnPrimary mainText="아래 버튼" showLeadingIcon={false} showTrailingIcon={false} showSubText={false} onClick={pressBehind} />
      {children}
    </div>
  )
}

/** 면·블러 토큰이 맞고, 아래 버튼 자리를 누르면 스크림이 받아서 버튼에 닿지 않는지. */
async function expectScrim(scope: HTMLElement) {
  const scrim = scope.querySelector<HTMLElement>('[data-slot="scrim"]')!
  const style = getComputedStyle(scrim)
  await expect(style.backgroundColor).toBe(resolveColor(scrim, 'var(--color-surface-neutral-fixed-deep-higher)'))
  await expect(style.backdropFilter).toContain('blur(')
  const button = scope.querySelector<HTMLButtonElement>('button')!
  const box = button.getBoundingClientRect()
  const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
  await expect(scrim.contains(hit)).toBe(true)
  pressBehind.mockClear()
  await userEvent.click(scrim)
  await expect(pressBehind).not.toHaveBeenCalled()
}

const meta = {
  title: 'Components/Foundations/PatternScrim',
  component: PatternScrim,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=2789-17288',
    },
  },
  args: { loading: false },
  argTypes: {
    loading: { control: 'boolean' },
  },
  render: (args) => (
    <Screen>
      <PatternScrim {...args} />
    </Screen>
  ),
} satisfies Meta<typeof PatternScrim>

export default meta
type Story = StoryObj<typeof meta>

/** Figma `loading=false`. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expectScrim(canvasElement)
    await expect(canvasElement.querySelector('[data-slot="loading-dots"]')).toBeNull()
  },
}

/** Figma `loading=true` — 가운데 로딩 점은 `inner/neutral/fixed-pale/base`. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expectScrim(canvasElement)
    const scrim = canvasElement.querySelector<HTMLElement>('[data-slot="scrim"]')!
    await expect(scrim.getAttribute('aria-busy')).toBe('true')
    const dots = scrim.querySelector<HTMLElement>('[data-slot="loading-dots"]')!
    await waitFor(() => expect(dots.querySelector('svg path')).not.toBeNull())
    // Figma 인스턴스와 같이 너비 `size/size-48`, 높이는 원본 비율
    await expect(dots.getBoundingClientRect().width).toBeCloseTo(parseFloat(getComputedStyle(dots).getPropertyValue('--spacing-size-48')), 1)
    await expect(dots.getBoundingClientRect().height).toBeGreaterThan(0)
    await expect(getComputedStyle(dots).color).toBe(resolveColor(scrim, 'var(--color-inner-neutral-fixed-pale-base)'))
  },
}

/** 8개 모드 — 면은 모드와 무관하게 진하다 (`fixed-deep`). 다크에서는 토큰 값이 조금 더 진하다. */
export const AllModes: Story = {
  args: { loading: true },
  render: (args) => (
    <div className="flex flex-wrap gap-global-spacing-16">
      {THEMES.map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-global-spacing-4">
          <span className="text-style-body-regular-b6">{theme}</span>
          <Screen>
            <PatternScrim {...args} />
          </Screen>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sections = canvasElement.querySelectorAll<HTMLElement>('section[data-theme]')
    await expect(sections.length).toBe(THEMES.length)
    for (const section of sections) await expectScrim(section)
  },
}
