import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { MICHELIN } from '@/assets/icons/manifest'
import { IconFrameStandalone } from '@/components/Icons/IconFrameStandalone'
import { BibGourmand } from './BibGourmand'

const meta = {
  title: 'Components/Icons/Icon Library/BibGourmand',
  component: BibGourmand,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: `https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=${MICHELIN['bib-gourmand'].node.replace(':', '-')}`,
    },
  },
} satisfies Meta<typeof BibGourmand>

export default meta
type Story = StoryObj<typeof meta>

/** 기본 크기 16×16. 색은 파일 안 고정값이라 모드와 무관하다. 이름이 없으면 장식으로 숨긴다. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector<SVGSVGElement>('svg[data-michelin="bib-gourmand"]')!
    await expect(svg.getBoundingClientRect().width).toBe(MICHELIN['bib-gourmand'].w)
    await expect(svg).toHaveAttribute('aria-hidden', 'true')
    await expect(svg.querySelectorAll('path').length).toBeGreaterThan(0)
  },
}

/** 이름을 주면 role="img" 로 드러난다. */
export const Labelled: Story = {
  args: { 'aria-label': 'Bib Gourmand' },
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg')!
    await expect(svg).toHaveAttribute('role', 'img')
    await expect(svg).not.toHaveAttribute('aria-hidden')
  },
}

/** icon-frame 안에서는 icon-wrap 을 채운다. */
export const InIconFrame: Story = {
  render: (args) => <IconFrameStandalone size="size-1" icon={<BibGourmand {...args} />} />,
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg')!
    const wrap = svg.parentElement!.getBoundingClientRect()
    await expect(svg.getBoundingClientRect().width).toBeCloseTo(wrap.width, 1)
  },
}
