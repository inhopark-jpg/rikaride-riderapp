import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { SOCIAL_MEDIA_ICONS_SET_NODE, SOCIAL_MEDIA_ICON_NODES, SOCIAL_PLATFORMS } from '@/assets/icons/manifest'
import { THEMES } from '../../../../.storybook/story-helpers'
import { SocialMediaIcons } from './SocialMediaIcons'

const FIGMA = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id='
const node = (id: string) => FIGMA + id.replace(':', '-')
const PLATFORMS = SOCIAL_PLATFORMS.map((p) => p.platform)

function resolveColor(scope: Element, value: string) {
  const probe = document.createElement('span')
  probe.style.color = value
  scope.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

/** flat=true 의 모든 면이 `inner/neutral/inverse/base` 로 칠해졌는지 (모드 따라감). */
async function expectFlat(svg: SVGSVGElement) {
  const want = resolveColor(svg, 'var(--color-inner-neutral-inverse-base)')
  await expect(getComputedStyle(svg).color).toBe(want)
  const painted = [...svg.querySelectorAll<SVGElement>('path, circle, rect, ellipse')].filter((el) => !el.closest('clipPath, mask'))
  await expect(painted.length).toBeGreaterThan(0)
  for (const el of painted) await expect(getComputedStyle(el).fill).toBe(want)
}

const meta = {
  title: 'Components/Icons/Icon Library/SocialMediaIcons',
  component: SocialMediaIcons,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: node(SOCIAL_MEDIA_ICONS_SET_NODE) },
  },
  args: { platform: 'Facebook', flat: false },
  argTypes: {
    platform: { control: 'select', options: PLATFORMS },
    flat: { control: 'boolean' },
  },
} satisfies Meta<typeof SocialMediaIcons>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: { design: { type: 'figma', url: node(SOCIAL_MEDIA_ICON_NODES.Facebook.color) } },
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector<SVGSVGElement>('svg[data-platform="Facebook"]')!
    await expect(svg).toHaveAttribute('data-flat', 'false')
    await expect(svg.getBoundingClientRect().width).toBe(16)
  },
}

/**
 * 27개 플랫폼 × flat false/true. flat=false 는 파일의 브랜드 색 그대로, flat=true 는 `inner/neutral/inverse/base` 한 색이라
 * 반대 면(`surface/neutral/inverse/base`) 위에 놓는다.
 */
export const FlatComparison: Story = {
  render: () => (
    <table className="text-style-body-regular-b6">
      <thead>
        <tr>
          <th className="p-global-spacing-4 text-left">platform</th>
          <th className="p-global-spacing-4">flat=false</th>
          <th className="p-global-spacing-4">flat=true</th>
        </tr>
      </thead>
      <tbody>
        {PLATFORMS.map((platform) => (
          <tr key={platform} data-platform-row={platform}>
            <td className="p-global-spacing-4">{platform}</td>
            <td className="p-global-spacing-4">
              <SocialMediaIcons platform={platform} />
            </td>
            <td className="bg-surface-neutral-inverse-base p-global-spacing-4">
              <SocialMediaIcons platform={platform} flat />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  play: async ({ canvasElement }) => {
    const color = canvasElement.querySelectorAll<SVGSVGElement>('svg[data-flat="false"]')
    const flat = canvasElement.querySelectorAll<SVGSVGElement>('svg[data-flat="true"]')
    await expect(color.length).toBe(PLATFORMS.length)
    await expect(flat.length).toBe(PLATFORMS.length)
    for (const svg of flat) await expectFlat(svg)
    const ids = [...canvasElement.querySelectorAll('[id]')].map((el) => el.id)
    await expect(new Set(ids).size).toBe(ids.length)
  },
}

/** 8개 모드 — flat=true 만 모드를 따라 색이 바뀐다. */
export const AllModes: Story = {
  render: () => (
    <div className="flex w-fit flex-col gap-global-spacing-8">
      {THEMES.map((theme) => (
        <section key={theme} data-theme={theme} className="flex items-center gap-global-spacing-12 bg-surface-neutral-inverse-base p-global-spacing-12">
          {(['Kakao', 'Instagram', 'YouTube', 'X (Twitter)'] as const).map((platform) => (
            <SocialMediaIcons key={platform} platform={platform} flat />
          ))}
          <span className="text-style-body-regular-b6 text-inner-neutral-inverse-base">{theme}</span>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const svg of canvasElement.querySelectorAll<SVGSVGElement>('svg[data-flat="true"]')) await expectFlat(svg)
  },
}
