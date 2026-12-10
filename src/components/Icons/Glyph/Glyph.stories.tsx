import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { GLYPHS, GLYPHS_WITH_NEGATIVE, GLYPH_NODES, ICON_SECTIONS } from '@/assets/icons/manifest'
import type { GlyphCategory, GlyphName } from '@/assets/icons/manifest'
import { ContainedIcon } from '@/components/Icons/ContainedIcon'
import { ContainedIconOverlayDark } from '@/components/Icons/ContainedIconOverlayDark'
import { ContainedIconOverlayLight } from '@/components/Icons/ContainedIconOverlayLight'
import { IconFrameStandalone } from '@/components/Icons/IconFrameStandalone'
import { THEMES } from '../../../../.storybook/story-helpers'
import { Glyph } from './Glyph'

const FIGMA = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id='
const node = (id: string) => FIGMA + id.replace(':', '-')
const ALL = [...GLYPHS.system, ...GLYPHS.travel] as GlyphName[]
const TYPES = ['brand', 'info', 'success', 'warning', 'error'] as const

/** CSS 변수를 같은 모드 범위 안에서 실제 색으로 풀어 본다 (계산된 fill 과 같은 표기로 비교하기 위해). */
function resolveColor(scope: Element, value: string) {
  const probe = document.createElement('span')
  probe.style.color = value
  scope.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

const layerPaths = (svg: Element, layer: 'positive' | 'negative') =>
  [...svg.querySelectorAll<SVGPathElement>(`[id$="-${layer}"]`)].flatMap((el) =>
    el.tagName === 'path' ? [el as SVGPathElement] : [...el.querySelectorAll<SVGPathElement>('path')],
  )

/** 문서 안 id 가 겹치지 않는지 — 인스턴스마다 접두어를 붙였는지 확인한다. */
async function expectUniqueIds(scope: Element) {
  const ids = [...scope.querySelectorAll('[id]')].map((el) => el.id)
  await expect(new Set(ids).size).toBe(ids.length)
}

/** positive 는 svg 의 글자색, negative 는 기대한 면 색으로 칠해졌는지. */
async function expectPaint(svg: SVGSVGElement, negative: string) {
  const color = getComputedStyle(svg).color
  for (const p of layerPaths(svg, 'positive')) await expect(getComputedStyle(p).fill).toBe(color)
  for (const p of layerPaths(svg, 'negative')) await expect(getComputedStyle(p).fill).toBe(resolveColor(svg, negative))
}

const meta = {
  title: 'Components/Icons/Icon Library/Glyph',
  component: Glyph,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: node(ICON_SECTIONS.system) },
  },
  args: { name: 'sprout' },
  argTypes: {
    name: { control: 'select', options: ALL },
  },
} satisfies Meta<typeof Glyph>

export default meta
type Story = StoryObj<typeof meta>

/** 파일 그대로의 크기(16)로 그린다. positive 는 부모 글자색(currentColor)을 따른다. */
export const Default: Story = {
  parameters: { design: { type: 'figma', url: node(GLYPH_NODES.sprout) } },
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector<SVGSVGElement>('svg[data-glyph="sprout"]')!
    await expect(svg).toHaveAttribute('aria-hidden', 'true')
    await expect(svg.getBoundingClientRect().width).toBe(16)
    await expect(layerPaths(svg, 'positive').length).toBeGreaterThan(0)
    await expectPaint(svg, 'var(--color-surface-neutral-default-base)')
  },
}

function Catalog({ category }: { category: GlyphCategory }) {
  return (
    <div className="grid grid-cols-6 gap-global-spacing-12">
      {GLYPHS[category].map((name) => (
        <figure key={name} data-name={name} className="flex flex-col items-center gap-global-spacing-4">
          <IconFrameStandalone size="size-3" icon={<Glyph name={name} />} />
          <figcaption className="text-style-body-regular-b6 text-inner-neutral-default-low">{name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

const expectCatalog = (category: GlyphCategory) => async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const svgs = canvasElement.querySelectorAll<SVGSVGElement>('svg[data-glyph]')
  await expect(svgs.length).toBe(GLYPHS[category].length)
  for (const svg of svgs) {
    // icon-wrap 을 채운다 (*:size-full) — 8×16 글리프도 정사각 상자 안에서 비율을 유지한다
    const wrap = svg.parentElement!.getBoundingClientRect()
    const box = svg.getBoundingClientRect()
    await expect(box.width).toBeCloseTo(wrap.width, 1)
    await expect(box.height).toBeCloseTo(wrap.height, 1)
    await expect(layerPaths(svg, 'positive').length).toBeGreaterThan(0)
  }
  await expectUniqueIds(canvasElement)
}

/** `system (source: IBM)` 섹션 141개 — Figma 순서, `icon-frame-standalone`(size-3) 안. */
export const System: Story = {
  parameters: { design: { type: 'figma', url: node(ICON_SECTIONS.system) } },
  render: () => <Catalog category="system" />,
  play: expectCatalog('system'),
}

/** `travel (source: IBM)` 섹션 55개. */
export const Travel: Story = {
  parameters: { design: { type: 'figma', url: node(ICON_SECTIONS.travel) } },
  render: () => <Catalog category="travel" />,
  play: expectCatalog('travel'),
}

/**
 * negative 레이어가 보이는 글리프 14개를 면 위에 놓는다. 면을 가진 컴포넌트가 `--glyph-negative` 로 자기 불투명 면 색을 넘기면
 * negative 가 그 색으로 칠해진다 — contained-icon `surface/{type}/default/base`, overlay-light `surface/neutral/default/base`,
 * overlay-dark `surface/neutral/inverse/base`.
 */
export const NegativeOnContainer: Story = {
  render: () => (
    <div className="flex flex-col gap-global-spacing-16">
      {GLYPHS_WITH_NEGATIVE.map((name) => (
        <div key={name} data-name={name} className="flex items-center gap-global-spacing-8">
          {TYPES.map((type) => (
            <ContainedIcon key={type} type={type} data-kind="contained" data-type={type} icon={<Glyph name={name} />} />
          ))}
          <ContainedIconOverlayLight type="brand" data-kind="overlay-light" icon={<Glyph name={name} />} />
          <div className="bg-surface-neutral-inverse-base p-global-spacing-4">
            <ContainedIconOverlayDark type="brand" data-kind="overlay-dark" icon={<Glyph name={name} />} />
          </div>
          <span className="text-style-body-regular-b6">{name}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const expected = {
      contained: (type: string) => `var(--color-surface-${type}-default-base)`,
      'overlay-light': () => 'var(--color-surface-neutral-default-base)',
      'overlay-dark': () => 'var(--color-surface-neutral-inverse-base)',
    }
    const items = canvasElement.querySelectorAll<HTMLElement>('[data-kind]')
    await expect(items.length).toBe(GLYPHS_WITH_NEGATIVE.length * (TYPES.length + 2))
    for (const item of items) {
      const svg = item.querySelector<SVGSVGElement>('svg[data-glyph]')!
      await expect(layerPaths(svg, 'negative').length).toBeGreaterThan(0)
      await expectPaint(svg, expected[item.dataset.kind as keyof typeof expected](item.dataset.type ?? ''))
    }
  },
}

/** 8개 모드 — 모드마다 positive 는 글자색, negative 는 기본 면 `surface/neutral/default/base` 로 칠해진다. */
export const AllModes: Story = {
  render: () => (
    <div className="flex w-fit flex-col gap-global-spacing-8">
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          className="flex items-center gap-global-spacing-12 bg-surface-neutral-default-base p-global-spacing-12 text-inner-neutral-default-base"
        >
          {(['sprout', 'location-filled', 'checkmark-filled', 'warning-filled', 'bus-filled', 'chevron-right'] as const).map((name) => (
            <IconFrameStandalone key={name} size="size-3" icon={<Glyph name={name} />} />
          ))}
          <span className="text-style-body-regular-b6">{theme}</span>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sections = canvasElement.querySelectorAll<HTMLElement>('section[data-theme]')
    await expect(sections.length).toBe(THEMES.length)
    for (const s of sections) {
      for (const svg of s.querySelectorAll<SVGSVGElement>('svg[data-glyph]')) await expectPaint(svg, 'var(--color-surface-neutral-default-base)')
    }
    await expectUniqueIds(canvasElement)
  },
}
