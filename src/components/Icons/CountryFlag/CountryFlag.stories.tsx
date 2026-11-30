import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from '@storybook/test'
import { COUNTRY_CODES, COUNTRY_FLAG_NODES, COUNTRY_FLAG_SET_NODE, COUNTRY_FLAG_SIZES } from '@/assets/icons/manifest'
import { THEMES } from '../../../../.storybook/story-helpers'
import { CountryFlag } from './CountryFlag'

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

/** 크기가 Figma 컴포넌트 크기와 같고, depth-1 바깥 선이 토큰 색(모드 따라감)으로 칠해졌는지. */
async function expectFlag(svg: SVGSVGElement) {
  // 국기 파일은 처음 그릴 때 내려받는다 — 그림이 들어올 때까지 기다린다
  await waitFor(() => expect(svg.querySelector('path[mask]')).not.toBeNull(), { timeout: 5000 })
  const code = svg.dataset.countryCode as keyof typeof COUNTRY_FLAG_SIZES
  // 레이아웃은 1/64px 단위로 반올림되므로 0.05 이내
  const box = svg.getBoundingClientRect()
  await expect(box.width).toBeCloseTo(COUNTRY_FLAG_SIZES[code].w, 1)
  await expect(box.height).toBeCloseTo(COUNTRY_FLAG_SIZES[code].h, 1)
  const stroke = svg.querySelector<SVGPathElement>('path[mask]')!
  await expect(getComputedStyle(stroke).fill).toBe(resolveColor(svg, 'var(--color-stroke-neutral-default-lowest)'))
  // 투명도는 토큰 색에 들어 있다 — 추가 투명도가 붙으면 0.1 × 0.1 로 거의 안 보인다
  await expect(getComputedStyle(stroke).fillOpacity).toBe('1')
  // mask 참조가 같은 svg 안의 mask 를 가리키는지 (id 접두어)
  const ref = stroke.getAttribute('mask')!.match(/url\(#(.+)\)/)![1]
  await expect(svg.querySelector(`mask[id="${ref}"]`)).not.toBeNull()
}

const meta = {
  title: 'Components/Icons/Icon Library/CountryFlag',
  component: CountryFlag,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: node(COUNTRY_FLAG_SET_NODE) },
  },
  args: { countryCode: 'KR' },
  argTypes: {
    countryCode: { control: 'select', options: COUNTRY_CODES },
  },
} satisfies Meta<typeof CountryFlag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: { design: { type: 'figma', url: node(COUNTRY_FLAG_NODES.KR) } },
  play: async ({ canvasElement }) => {
    await expectFlag(canvasElement.querySelector<SVGSVGElement>('svg[data-country-code="KR"]')!)
  },
}

/** `country-flag` 의 country-code 255개 — Figma 옵션 순서. 같은 국기를 두 번 그려도 id 가 겹치지 않는다. */
export const All: Story = {
  render: () => (
    <div className="grid grid-cols-10 gap-global-spacing-12">
      {COUNTRY_CODES.map((code) => (
        <figure key={code} className="flex flex-col items-center gap-global-spacing-4">
          <CountryFlag countryCode={code} />
          <figcaption className="text-style-body-regular-b6 text-inner-neutral-default-low">{code}</figcaption>
        </figure>
      ))}
      <figure className="flex flex-col items-center gap-global-spacing-4">
        <CountryFlag countryCode="KR" data-duplicate />
        <figcaption className="text-style-body-regular-b6 text-inner-neutral-default-low">KR (2번째)</figcaption>
      </figure>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const svgs = canvasElement.querySelectorAll<SVGSVGElement>('svg[data-country-code]')
    await expect(svgs.length).toBe(COUNTRY_CODES.length + 1)
    await expect(new Set([...svgs].map((s) => s.dataset.countryCode)).size).toBe(COUNTRY_CODES.length)
    for (const svg of svgs) await expectFlag(svg)
    const ids = [...canvasElement.querySelectorAll('[id]')].map((el) => el.id)
    await expect(new Set(ids).size).toBe(ids.length)
  },
}

/** 8개 모드 — 그림 색은 고정이고, 바깥 선만 모드의 `stroke/neutral/default/lowest` 를 따른다. */
export const AllModes: Story = {
  render: () => (
    <div className="flex w-fit flex-col gap-global-spacing-8">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex items-center gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-12 text-inner-neutral-default-base"
        >
          {(['KR', 'JP', 'US', 'ID', 'MC', 'PL'] as const).map((code) => (
            <CountryFlag key={code} countryCode={code} />
          ))}
          <span className="text-style-body-regular-b6">{theme}</span>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const svg of canvasElement.querySelectorAll<SVGSVGElement>('svg[data-country-code]')) await expectFlag(svg)
  },
}
