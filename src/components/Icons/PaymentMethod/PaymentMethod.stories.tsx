import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from '@storybook/test'
import { PAYMENT_METHODS, PAYMENT_METHOD_SET_NODE, PAYMENT_METHOD_TYPES } from '@/assets/icons/manifest'
import { THEMES } from '../../../../.storybook/story-helpers'
import { PaymentMethod } from './PaymentMethod'

const FIGMA = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id='
const node = (id: string) => FIGMA + id.replace(':', '-')

function resolveColor(scope: Element, value: string) {
  const probe = document.createElement('span')
  probe.style.color = value
  scope.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

/** 면이 `surface/neutral/inverse/high` × 0.1, 로고 PNG 가 manifest 자리에 실제로 불러와졌는지. */
async function expectMethod(svg: SVGSVGElement) {
  const type = svg.dataset.paymentMethod as keyof typeof PAYMENT_METHODS
  const { size, frame, logo } = PAYMENT_METHODS[type]
  const box = svg.getBoundingClientRect()
  await expect(box.width).toBe(size.w)
  await expect(box.height).toBe(size.h)
  const rect = svg.querySelector('rect')!
  await expect(getComputedStyle(rect).fill).toBe(resolveColor(svg, 'var(--color-surface-neutral-inverse-high)'))
  await expect(Number(rect.getAttribute('fill-opacity'))).toBe(frame.opacity)
  const image = svg.querySelector('image')!
  await expect(Number(image.getAttribute('width'))).toBe(logo.w)
  // 로고 PNG 가 실제로 내려받아지는지 (경로가 틀리면 404)
  const res = await fetch(image.getAttribute('href')!)
  await expect(res.ok).toBe(true)
  await expect(res.headers.get('content-type')).toContain('image/png')
}

const meta = {
  title: 'Components/Icons/Icon Library/PaymentMethod',
  component: PaymentMethod,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: node(PAYMENT_METHOD_SET_NODE) },
  },
  args: { type: 'VISA' },
  argTypes: {
    type: { control: 'inline-radio', options: PAYMENT_METHOD_TYPES },
  },
} satisfies Meta<typeof PaymentMethod>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: { design: { type: 'figma', url: node(PAYMENT_METHODS.VISA.node) } },
  play: async ({ canvasElement }) => {
    await expectMethod(canvasElement.querySelector<SVGSVGElement>('svg[data-payment-method="VISA"]')!)
  },
}

/** Figma `type` 4개 — 기본 크기(16)와 4배로 키운 것. */
export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-global-spacing-16">
      <div className="flex items-center gap-global-spacing-12">
        {PAYMENT_METHOD_TYPES.map((type) => (
          <PaymentMethod key={type} type={type} />
        ))}
      </div>
      <div className="flex items-center gap-global-spacing-12">
        {PAYMENT_METHOD_TYPES.map((type) => (
          <PaymentMethod key={type} type={type} data-zoom className="size-global-spacing-64" />
        ))}
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const svgs = [...canvasElement.querySelectorAll<SVGSVGElement>('svg[data-payment-method]:not([data-zoom])')]
    await expect(svgs.length).toBe(PAYMENT_METHOD_TYPES.length)
    await waitFor(async () => {
      for (const svg of svgs) await expectMethod(svg)
    })
  },
}

/** 8개 모드 — 로고 뒤 면은 모드의 `surface/neutral/inverse/high` 를 따른다. */
export const AllModes: Story = {
  render: () => (
    <div className="flex w-fit flex-col gap-global-spacing-8">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex items-center gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-12 text-inner-neutral-default-base"
        >
          {PAYMENT_METHOD_TYPES.map((type) => (
            <PaymentMethod key={type} type={type} />
          ))}
          <span className="text-style-body-regular-b6">{theme}</span>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const svg of canvasElement.querySelectorAll<SVGSVGElement>('svg[data-payment-method]')) {
      const rect = svg.querySelector('rect')!
      await expect(getComputedStyle(rect).fill).toBe(resolveColor(svg, 'var(--color-surface-neutral-inverse-high)'))
    }
  },
}
