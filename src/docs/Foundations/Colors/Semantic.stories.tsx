import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { DocPage } from '../DocPage'
import { CAPTION, CAPTION_SUB, CELL, HEAD, LABEL, SUB, TABLE } from '../docTable'
import { attrMode, hasVar, leaves, node, valueIn } from '../docTokens'
import { Swatch } from './Swatch'
import { figmaNode } from '../../../../.storybook/story-helpers'

/*
 * Figma `Colors` 페이지의 문서 중 semantic 토큰 — spec 「색상」과 같은 문장, 최상위(surface·stroke·inner …)마다 표 하나.
 * 표와 값은 design-tokens.json 에서 읽는다. 칸의 색은 CSS 변수라 툴바 Theme 를 따라 바뀐다.
 */

/** Figma spec 「색상」과 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const COLOR_GUIDE = `
- 색은 두 층이다. 이 페이지의 색상표는 원색(primitive)이고, 화면에 직접 쓰지 않는다. 화면에는 원색을 가리키는 semantic 토큰만 쓴다. 모드를 바꾸면 semantic 토큰이 가리키는 원색이 바뀐다.
- semantic 토큰 이름은 \`{역할}/{그룹}/{맥락}/{단계}\` 다.
  - 역할: \`surface\` 면 · \`stroke\` 선 · \`inner\` 면 위의 글자·아이콘
  - 그룹: \`neutral\` · \`brand\` · \`success\` · \`error\` · \`warning\` · \`info\`
  - 맥락: \`default\` 모드를 따라감 · \`inverse\` default 의 반대 톤 · \`fixed-deep\` 모드와 무관하게 늘 진함 · \`fixed-pale\` 늘 연함
  - 단계: \`surface\` 는 불투명 \`base\`·\`low\`·\`lower\`·\`lowest\`(아래로 갈수록 물러난 면)와 반투명 \`high\`·\`higher\`·\`highest\`(아래가 비침, \`highest\` 가 가장 덜 비침). \`stroke\`·\`inner\` 는 \`base\`(가장 강함)부터 \`lowest\` 까지.
- 이 구조 밖에 \`interactive\`(버튼·토글처럼 상태가 색으로 바뀌는 컨트롤), \`state\`(눌림·비활성 덧칠), \`styles\`(그림자·그라디언트가 쓰는 색 — 레이어에 직접 쓰지 않음)가 있다.
- 면은 맥락과 단계로 고른다. 글자·아이콘·선은 실제로 얹히는 배경과의 대비로 고르고, 반투명 면이면 뒤에 비치는 것까지 합친 배경으로 본다. 본문 글자는 \`inner/neutral\` 을 쓰고, 색 그룹 잉크는 아이콘·그래픽에 쓴다. 권장 대비는 본문 4.5 이상, 큰 글자·아이콘 3.0 이상.
- 모드는 \`{명도}/{브랜드}\` 다 (\`light/rikaride\`, \`dark/rikaride\`, \`light/govt-navy\` …). 화면 전체가 아니라 영역 단위로 다른 모드를 지정할 수 있다.
- 색상표의 \`(main)\` 이 그 색의 대표색이다. alpha 줄의 숫자는 불투명도다 (200 = 20%).
`

/** 최상위마다 어디에 쓰는지 — Figma `Colors` 페이지의 같은 표 옆에 같은 문장을 둔다. 한쪽을 고치면 다른 쪽도 고친다. */
const USAGE: Record<string, string> = {
  surface:
    '면: 화면 배경, 카드, 시트, 바, 다이얼로그. 뒤가 비치지 않는 면은 불투명 단계를 쓴다. `base` 가 기준면이고, 뒤로 물러나는 면일수록 `low` → `lowest` 로 내린다. 면·사진·지도 위에 떠 있거나 덧칠하는 면(스낵바, GNB, 플로팅 버튼)은 반투명 `high`~`highest` 를 쓴다. 맥락은 모드를 따라 뒤집히면 `default`, 반대 톤이면 `inverse`(어두운 배너·툴팁), 사진·지도 위처럼 모드와 무관하면 `fixed-*` 다.',
  stroke:
    '테두리·구분선. 선이 실제로 놓인 배경 위에서 보이는 맥락을 고른다. 단계(`base` 가 가장 진함)는 면의 단계와 상관없이 필요한 세기로 고른다.',
  inner:
    '면 위에 얹는 글자와 아이콘. 얹힌 실제 배경과의 대비로 고르고, 반투명 면이면 뒤에 비치는 것까지 합쳐서 본다. 본문 글자는 `neutral`, 색 그룹은 아이콘·그래픽에 쓴다. `base` 가 가장 강하고 `lowest` 는 장식·비활성 수준이다.',
  interactive:
    '버튼·칩·토글·입력·탭처럼 상태가 색으로 바뀌는 컨트롤. 카드·리스트 행처럼 눌림 말고는 색이 안 바뀌는 그릇은 `surface`·`stroke`·`inner` 를 쓴다. 면·선·글자의 상태는 따로 움직일 수 있다.',
  state:
    '이미 칠해진 면 위에 덧입히는 상태. `pressed/on-*` 의 이름은 덧칠 아래 면을 가리킨다. `disabled/global` 은 색이 아니라 불투명도이고, 비활성으로 보일 범위의 가장 바깥 레이어 하나에 건다.',
  styles:
    '그림자·그라디언트 스타일이 가져다 쓰는 색. 레이어에 직접 칠하지 않는다. 이 색이 있어서 모드를 바꾸면 그림자·그라디언트도 함께 바뀐다.',
}

/** 표 읽는 법 — 문서 화면에만 있는 안내라 Figma 에는 없다. */
const SWATCH_NOTE = `
칸의 색은 툴바 **Theme** 에서 고른 모드다. 체크무늬 위에 칠해서, 반투명 색은 체크무늬가 비친다. 칸 아래는 그 모드에서 가리키는 원색과 값이다.
`

/** 불투명도 토큰 칸 읽는 법 — 문서 화면에만 있는 안내다. */
const OPACITY_NOTE = '`disabled` 칸은 브랜드 면에 그 불투명도를 건 모습이다.'

const SEMANTIC = 'color-semantic'

/** 토큰 경로 → theme.css 변수 이름. 색은 `--color-*`, 불투명도(state/disabled)는 `--opacity-*`. */
function cssVar(path: string[], type: string) {
  const name = `--${type === 'color' ? 'color' : 'opacity'}-${path.join('-')}`
  return hasVar(name) ? name : undefined
}

function TokenCell({ path, mode }: { path: string[]; mode: string }) {
  const found = leaves(node([SEMANTIC, ...path]), path)[0]
  if (!found) return <td className={CELL} />
  const { value, alias } = valueIn(found.leaf, mode)
  const name = cssVar(path, found.leaf.$type)
  return (
    <td className={CELL}>
      <div className="flex flex-col gap-global-spacing-4">
        {!name ? (
          <span className={SUB}>—</span>
        ) : found.leaf.$type === 'color' ? (
          <Swatch color={`var(${name})`} />
        ) : (
          <Swatch opacity={`var(${name})`} />
        )}
        <span className="text-style-body-medium-b4">{path.at(-1)}</span>
        {alias && <span className={SUB}>{alias.replace('color-primitive/', '')}</span>}
        <span className={SUB}>{String(value)}</span>
      </div>
    </td>
  )
}

/**
 * 한 최상위(surface·stroke·inner·interactive …)의 표. 마지막 세그먼트(단계·상태)가 칸, 나머지가 줄이다.
 * 칸 순서는 토큰 파일에 적힌 순서를 따른다.
 */
function SemanticTable({ root, mode }: { root: string; mode: string }) {
  const tokens = leaves(node([SEMANTIC, root]), [root])
  const rows = [...new Set(tokens.map(({ path }) => path.slice(0, -1).join('/')))]
  const columns = [...new Set(tokens.map(({ path }) => path.at(-1)!))]
  return (
    <table className={TABLE}>
      <caption className={CAPTION}>
        {root} <span className={CAPTION_SUB}>· {mode}</span>
      </caption>
      <thead>
        <tr>
          <th className={HEAD}>토큰</th>
          {columns.map((column) => (
            <th key={column} className={HEAD}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row}>
            <td className={CELL}>
              <span className={LABEL}>{row}</span>
            </td>
            {columns.map((column) => (
              <TokenCell key={column} path={[...row.split('/'), column]} mode={mode} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const meta = {
  title: 'Foundations/Colors/Semantic',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: COLOR_GUIDE } },
    design: { type: 'figma', url: figmaNode('3558-50376') },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** 툴바 Theme(`light-rikaride`) → Figma 모드 이름(`light/rikaride`). */
const modeOf = (theme: unknown) => attrMode(String(theme ?? 'light-rikaride'))

const semantic = (root: string, note = SWATCH_NOTE): Story => ({
  name: root[0].toUpperCase() + root.slice(1),
  parameters: { docs: { description: { story: `${USAGE[root]}\n\n${note}` } } },
  render: (_, { globals }) => <SemanticTable root={root} mode={modeOf(globals.theme)} />,
})

export const Surface: Story = {
  ...semantic('surface'),
  play: async ({ canvasElement }) => {
    // 칸마다 실제로 있는 CSS 변수를 칠한다 (없는 이름을 가리키면 '—')
    const table = canvasElement.querySelector('table')!
    await expect(table.querySelectorAll('td span.absolute').length).toBeGreaterThan(0)
    await expect(table.textContent).not.toContain('—')
  },
}
export const Stroke: Story = semantic('stroke')
export const Inner: Story = semantic('inner')
export const Interactive: Story = semantic('interactive')
export const State: Story = semantic('state', `${SWATCH_NOTE}\n${OPACITY_NOTE}`)
export const Styles: Story = semantic('styles')
