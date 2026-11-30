import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from '@storybook/test'
import { MICHELIN } from '@/assets/icons/manifest'
import { IconFrameStandalone } from '@/components/Icons/IconFrameStandalone'
import { MichelinStar } from './MichelinStar'

const meta = {
  title: 'Components/Icons/Icon Library/MichelinStar',
  component: MichelinStar,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: `https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=${MICHELIN['michelin-star'].node.replace(':', '-')}`,
    },
  },
} satisfies Meta<typeof MichelinStar>

export default meta
type Story = StoryObj<typeof meta>

/** 기본 크기 16×16, PNG(3배)가 실제로 불러와진다. 대체 텍스트가 없으면 장식(alt="")이다. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector<HTMLImageElement>('img[data-michelin="michelin-star"]')!
    await waitFor(() => expect(img.complete && img.naturalWidth > 0).toBe(true))
    await expect(img.naturalWidth).toBe(MICHELIN['michelin-star'].w * 3)
    await expect(img.getBoundingClientRect().width).toBe(MICHELIN['michelin-star'].w)
    await expect(img).toHaveAttribute('alt', '')
  },
}

/** icon-frame 안에서는 icon-wrap 을 채운다. */
export const InIconFrame: Story = {
  render: (args) => <IconFrameStandalone size="size-1" icon={<MichelinStar {...args} />} />,
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector('img')!
    const wrap = img.parentElement!.getBoundingClientRect()
    await expect(img.getBoundingClientRect().width).toBeCloseTo(wrap.width, 1)
  },
}
