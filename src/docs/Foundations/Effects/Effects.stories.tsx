import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { _GradientLayer } from '@/components/Foundation/_GradientLayer'
import type { GradientLayerDirection } from '@/components/Foundation/_GradientLayer/types'
import { Backdrop } from '../Backdrop'
import { DocPage } from '../DocPage'
import { CAPTION, CELL, HEAD, LABEL, SUB, TABLE } from '../docTable'
import { attrMode, leaves, node, valueIn } from '../docTokens'
import { figmaNode } from '../../../../.storybook/story-helpers'

/*
 * Figma `Effects` 페이지의 문서 — spec 「효과」와 같은 문장, 효과를 실제로 건 예시, 값 표.
 * 값은 design-tokens.json 의 Figma 값 그대로다 (블러 반경은 Figma 단위).
 */

/** Figma spec 「효과」와 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const GUIDE = `
- \`shadow\` 는 \`low\`·\`mid\`·\`high\` 3단계이고, 높을수록 더 떠 보인다. 그림자 색은 라이트·다크 모두 어두운 색이다 — 다크에서 뒤집으면 그림자가 아니라 빛처럼 보인다.
- \`background-blur\` 의 \`uniform\` 은 영역 전체를 같은 세기로 흐린다. \`progressive\` 는 흐림이 한쪽으로 점점 사라지고, 방향(up·down·left·right)은 흐림이 사라지는 쪽이다. 고정 헤더·하단바 밑으로 콘텐츠가 들어갈 때 쓴다.
- \`liquid-glass\` 는 굴절·하이라이트·서리 같은 값으로 정의한 유리 재질이다. iOS Liquid Glass 로만 구현하고, 그 밖의 플랫폼은 반투명 면 + \`background-blur\` + \`shadow\` 로 대신한다.
`

const EFFECTS = 'effects'

/** 효과 하나(`shadow/low` 등)의 필드 표. 다른 토큰을 가리키는 필드(그림자 색)는 가리키는 토큰과 그 모드의 값. */
function ValueTable({ path, mode }: { path: string[]; mode: string }) {
  const fields = leaves(node([EFFECTS, ...path]))
  return (
    <table className={TABLE}>
      <caption className={CAPTION}>{path.join('/')}</caption>
      <thead>
        <tr>
          <th className={HEAD}>필드</th>
          <th className={HEAD}>값</th>
        </tr>
      </thead>
      <tbody>
        {fields.map(({ path: field, leaf }) => {
          const { value, alias } = valueIn(leaf, mode)
          return (
            <tr key={field.join('/')}>
              <td className={CELL}>
                <span className={LABEL}>{field.at(-1)}</span>
              </td>
              <td className={CELL}>
                {alias ? (
                  <>
                    {alias.replace('color-semantic/', '')} <span className={SUB}>· {String(value)}</span>
                  </>
                ) : (
                  String(value)
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const SHADOW: Record<string, string> = { low: 'shadow-low', mid: 'shadow-mid', high: 'shadow-high' }

function Shadows({ mode }: { mode: string }) {
  return (
    <div className="flex flex-wrap items-start gap-global-spacing-40">
      {Object.entries(SHADOW).map(([level, utility]) => (
        <div key={level} className="flex flex-col gap-global-spacing-24">
          <div
            data-shadow={level}
            className={`size-global-size-80 rounded-global-radius-16 bg-surface-neutral-default-base ${utility}`}
          />
          <ValueTable path={['shadow', level]} mode={mode} />
        </div>
      ))}
    </div>
  )
}

/** progressive 예시가 놓이는 가장자리 — 흐림이 가장 센 쪽이 그 가장자리이고, 이름의 방향으로 사라진다. */
const EDGE: Record<GradientLayerDirection, string> = {
  down: 'absolute inset-x-0 top-0 h-global-size-80',
  up: 'absolute inset-x-0 bottom-0 h-global-size-80',
  left: 'absolute inset-y-0 right-0 w-global-size-80',
  right: 'absolute inset-y-0 left-0 w-global-size-80',
}

function Blurs({ mode }: { mode: string }) {
  const progressive = Object.keys(node([EFFECTS, 'background-blur', 'progressive']) as object)
  return (
    <div className="flex flex-col gap-global-spacing-40">
      <div className="flex flex-wrap items-start gap-global-spacing-24">
        <figure className="flex flex-col gap-global-spacing-8">
          <Backdrop>
            <div data-blur="uniform" className="absolute inset-y-0 right-0 w-global-size-80 backdrop-blur-uniform-mid" />
          </Backdrop>
          <figcaption className="text-style-body-medium-b6">uniform/mid</figcaption>
        </figure>
        <ValueTable path={['background-blur', 'uniform', 'mid']} mode={mode} />
      </div>
      <div className="flex flex-wrap items-start gap-global-spacing-24">
        {progressive.map((name) => {
          const direction = name.split('-').at(-1) as GradientLayerDirection
          return (
            <div key={name} className="flex flex-col gap-global-spacing-8">
              <Backdrop>
                <_GradientLayer direction={direction} backgroundBlur className={EDGE[direction]} />
              </Backdrop>
              <ValueTable path={['background-blur', 'progressive', name]} mode={mode} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LiquidGlass({ mode }: { mode: string }) {
  const levels = Object.keys(node([EFFECTS, 'liquid-glass']) as object)
  return (
    <div className="flex flex-wrap items-start gap-global-spacing-24">
      {levels.map((level) => (
        <ValueTable key={level} path={['liquid-glass', level]} mode={mode} />
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Effects',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: GUIDE } },
    design: { type: 'figma', url: figmaNode('3558-50374') },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const modeOf = (theme: unknown) => attrMode(String(theme ?? 'light-rikaride'))

/** 효과마다 어디에 쓰는지 — Figma `Effects` 페이지의 같은 예시 옆에 같은 문장을 둔다. 한쪽을 고치면 다른 쪽도 고친다. */
const USAGE = {
  shadow: '떠 있는 요소를 바닥과 구분한다. 높을수록 더 떠 보이는 요소(모달, 플로팅 버튼)에 쓴다.',
  blur: '`uniform` 은 영역 전체를 같은 세기로 흐린다. `progressive` 는 고정 헤더·하단바 밑으로 들어가는 콘텐츠를 서서히 흐리고, 같은 자리에 gradient 를 함께 쓰는 경우가 많다.',
  liquidGlass: 'iOS 에서 떠 있는 요소의 유리 재질. 다른 플랫폼은 반투명 면 + `background-blur` + `shadow` 로 대신한다.',
}

/** 용도 문장 뒤에 그 표·예시를 읽는 법(문서 화면에만 있는 안내)을 붙인다. */
const usage = (effect: keyof typeof USAGE, note: string) => ({ docs: { description: { story: `${USAGE[effect]}\n\n${note}` } } })

export const Shadow: Story = {
  parameters: usage('shadow', '그림자 색은 툴바 **Theme** 에서 고른 모드의 값이다.'),
  render: (_, { globals }) => <Shadows mode={modeOf(globals.theme)} />,
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll<HTMLElement>('[data-shadow]')) {
      await expect(getComputedStyle(card).boxShadow).not.toBe('none')
    }
  },
}

export const BackgroundBlur: Story = {
  name: 'Background Blur',
  parameters: usage(
    'blur',
    '`uniform` 은 오른쪽 띠 전체를 같은 세기로 흐렸다. `progressive` 는 실제로 쓰는 모습대로 `gradient` 와 함께 깔았다 — 흐림이 센 가장자리에서 이름의 방향으로 사라진다.',
  ),
  render: (_, { globals }) => <Blurs mode={modeOf(globals.theme)} />,
  play: async ({ canvasElement }) => {
    const uniform = canvasElement.querySelector<HTMLElement>('[data-blur="uniform"]')!
    await expect(getComputedStyle(uniform).backdropFilter).toContain('blur')
  },
}

export const LiquidGlassValues: Story = {
  name: 'Liquid Glass',
  parameters: usage('liquidGlass', 'iOS Liquid Glass 에 넘기는 값이다. 그 밖의 플랫폼에서는 쓰지 않으므로 예시가 없다.'),
  render: (_, { globals }) => <LiquidGlass mode={modeOf(globals.theme)} />,
}
