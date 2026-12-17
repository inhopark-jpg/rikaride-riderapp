import type { Meta, StoryObj } from '@storybook/react'
import { _GradientLayer } from '@/components/Foundation/_GradientLayer'
import type { GradientLayerDirection, GradientLayerType } from '@/components/Foundation/_GradientLayer/types'
import { Backdrop } from '../Backdrop'
import { DocPage } from '../DocPage'
import { TOKENS } from '../docTokens'
import { figmaNode } from '../../../../.storybook/story-helpers'

/*
 * Figma `Colors` 페이지의 gradient — spec 「gradient」와 같은 문장, 색상 스타일마다 예시 하나.
 */

/** Figma spec 「gradient」와 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const GRADIENT_GUIDE = `
- 스크롤되는 콘텐츠가 고정 헤더·하단바·옆 경계 밑으로 들어갈 때, 잘린 느낌 없이 면으로 녹여 없애는 데 쓴다.
- 이름은 \`{종류}-{방향}\` 이다. \`overlay\` 는 반투명에서 투명으로(아래가 비침), \`solid\` 는 불투명한 면 색에서 투명으로. 방향은 그라디언트가 사라지는 쪽이다 — \`down\` 은 위가 진하고 아래로 사라진다.
- 같은 자리에 progressive blur 를 함께 쓰는 경우가 많다. 그쪽은 흐림, 이쪽은 색이다.
- 색은 모드를 따라 바뀐다.
`

/** 그라디언트가 놓이는 가장자리 — 진한 쪽이 그 가장자리이고, 이름의 방향으로 사라진다. */
const EDGE: Record<GradientLayerDirection, string> = {
  down: 'absolute inset-x-0 top-0 h-global-size-80',
  up: 'absolute inset-x-0 bottom-0 h-global-size-80',
  left: 'absolute inset-y-0 right-0 w-global-size-80',
  right: 'absolute inset-y-0 left-0 w-global-size-80',
}

function GradientGrid() {
  const names = Object.keys((TOKENS.$paintStyles as object) ?? {}).filter((name) => name.startsWith('gradient/'))
  return (
    <div className="flex flex-wrap gap-global-spacing-24">
      {names.map((name) => {
        const [type, direction] = name.replace('gradient/', '').split('-') as [GradientLayerType, GradientLayerDirection]
        return (
          <figure key={name} className="flex flex-col gap-global-spacing-8">
            <Backdrop>
              <_GradientLayer type={type} direction={direction} className={EDGE[direction]} />
            </Backdrop>
            <figcaption className="text-style-body-medium-b6">{name}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

const meta = {
  title: 'Foundations/Colors/Gradient',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: GRADIENT_GUIDE } },
    design: { type: 'figma', url: figmaNode('3558-50376') },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Gradient: Story = {
  name: 'Gradient',
  render: () => <GradientGrid />,
}
