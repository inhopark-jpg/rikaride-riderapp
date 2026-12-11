import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { DocPage } from '../DocPage'
import { CAPTION, CELL, LABEL, SUB, TABLE } from '../docTable'
import { TOKENS, leaves, node } from '../docTokens'
import { Swatch } from './Swatch'
import { figmaNode } from '../../../../.storybook/story-helpers'

/*
 * Figma `Colors` 페이지의 원색 표 — 패밀리(neutral·govt-navy …)마다 스토리 하나.
 * 원색은 CSS 변수로 내보내지 않으므로(화면에서 못 쓰게) 토큰 파일의 값으로 칠한다.
 */

/** 첫 줄은 문서 화면의 안내, 둘째 줄은 Figma spec 「색상」의 마지막 줄과 같은 문장이다. */
const PRIMITIVE_GUIDE = `
- 원색 표. 화면에는 쓰지 않고, semantic 토큰이 가리키는 대상이다. 모드와 무관하다.
- 색상표의 \`(main)\` 이 그 색의 대표색이다. alpha 줄의 숫자는 불투명도다 (200 = 20%).
`

const PRIMITIVE = 'color-primitive'

/** 토큰 파일에 있는 패밀리 — 아래 스토리 목록과 같아야 한다 (Neutral 의 play 가 확인). */
const FAMILIES = Object.keys(TOKENS[PRIMITIVE] as object).filter((key) => !key.startsWith('$'))

function FamilyTable({ family }: { family: string }) {
  const ramps = Object.keys(node([PRIMITIVE, family]) as object).filter((key) => !key.startsWith('$'))
  return (
    <table className={TABLE}>
      <caption className={CAPTION}>{family}</caption>
      <tbody>
        {ramps.map((ramp) => {
          const steps = leaves(node([PRIMITIVE, family, ramp]), []).sort((a, b) => parseInt(a.path[0]) - parseInt(b.path[0]))
          return (
            <tr key={ramp}>
              <td className={CELL}>
                <span className={LABEL}>{ramp}</span>
              </td>
              {steps.map(({ path, leaf }) => (
                <td key={path[0]} className={CELL}>
                  <div className="flex flex-col gap-global-spacing-4">
                    <Swatch color={String(leaf.$value)} />
                    <span className="text-style-body-medium-b4">{path[0]}</span>
                    <span className={SUB}>{String(leaf.$value)}</span>
                  </div>
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const meta = {
  title: 'Foundations/Colors/Primitive',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: PRIMITIVE_GUIDE } },
    design: { type: 'figma', url: figmaNode('3558-50376') },
  },
  // 스토리 이름이 곧 패밀리 이름이다 (사이드바에 Figma 이름 그대로 보이도록 스토리마다 `name` 을 적는다)
  render: (_, { name }) => <FamilyTable family={name} />,
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {
  name: 'neutral',
  play: async () => {
    // Figma 에서 패밀리가 늘거나 줄면 스토리 목록도 고쳐야 한다
    await expect(FAMILIES).toEqual(STORY_FAMILIES)
  },
}
export const GovtNavy: Story = { name: 'govt-navy' }
export const SkyBlue: Story = { name: 'sky-blue' }
export const CoralOrange: Story = { name: 'coral-orange' }
export const OceanTeal: Story = { name: 'ocean-teal' }
export const MangoYellow: Story = { name: 'mango-yellow' }
export const DuskMagenta: Story = { name: 'dusk-magenta' }
export const ErrorRed: Story = { name: 'error-red' }
export const WarningYellow: Story = { name: 'warning-yellow' }
export const SuccessGreen: Story = { name: 'success-green' }
export const InfoBlue: Story = { name: 'info-blue' }

const STORY_FAMILIES = [Neutral, GovtNavy, SkyBlue, CoralOrange, OceanTeal, MangoYellow, DuskMagenta, ErrorRed, WarningYellow, SuccessGreen, InfoBlue].map(
  (story) => story.name,
)
