import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { DocPage } from '../DocPage'
import { CAPTION, CAPTION_SUB, CELL, HEAD, LABEL, SUB, TABLE } from '../docTable'
import { TOKENS, leaves, modeAttr, modesOf, node, utilityStyle, valueIn } from '../docTokens'
import { figmaNode } from '../../../../.storybook/story-helpers'

/*
 * Figma `Typography` 페이지의 문서 — spec 「타이포그래피」와 같은 문장, 카테고리·굵기별 텍스트 스타일 표.
 * 예시 글자는 생성된 `text-style-*` 유틸의 선언을 그대로 걸고, 크기·행간은 design-tokens.json 에서 그 언어 모드로 읽는다.
 */

/** Figma spec 「타이포그래피」와 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const GUIDE = `
- 텍스트에는 텍스트 스타일 \`{카테고리}/{굵기}/{스텝}\` 을 통째로 적용한다 (예: \`body/medium/b3\`). 글꼴·굵기·크기·행간·자간을 따로 고르지 않는다.
- 카테고리: \`display\` 가장 큰 제목 · \`headline\` 제목 · \`body\` 본문과 UI · \`magazine\` 에디토리얼 느낌의 세리프
- 스텝은 1 이 가장 크고, 숫자가 커질수록 작아진다.
- 굵기는 카테고리마다 다르다. \`display\`·\`headline\` 은 \`bold\` 만, \`body\` 는 \`regular\`·\`medium\`·\`bold\`, \`magazine\` 은 \`regular\`·\`bold\`. 없는 굵기가 필요하면 다른 카테고리에서 빌리지 말고 먼저 정한다.
- \`display\` 는 언어마다 글꼴이 다르다 (옆 표의 korean·english·other). 앱 언어가 바뀌면 글꼴과 문구를 함께 바꾼다.
- 아이콘과 나란히 놓는 텍스트는 같은 카테고리·스텝의 \`icon-frame\` 을 쓴다.
`

const TYPEFACE = 'typeface-semantic'
/** 이 앱(rikaride)의 언어 모드. 같은 컬렉션의 다른 브랜드 모드는 이 문서 대상이 아니다. */
const APP_MODES = modesOf(TYPEFACE).filter((mode) => mode.startsWith('rikaride/'))
const DEFAULT_MODE = APP_MODES[0]

/** 예시 문장 — Figma 표의 문장과 같다. */
const SAMPLE: Record<string, string> = {
  'rikaride/korean': '여행을 스트리밍하다, RIKARIDE',
  'rikaride/english': 'Stream your journey, RIKARIDE',
  'rikaride/other': '旅行をストリーミングする, RIKARIDE',
}

const STYLE_NAMES = Object.keys((TOKENS.$textStyles as object) ?? {})

/** `{카테고리}/{굵기}` 묶음 (파일 순서). */
function weightsOf(category: string) {
  return [...new Set(STYLE_NAMES.filter((name) => name.startsWith(`${category}/`)).map((name) => name.split('/')[1]))]
}

/** 그 모드에서 `{속성}/{카테고리}/{스텝}` 의 값. */
function metric(property: 'font-size' | 'line-height', category: string, step: string, mode: string) {
  const found = leaves(node([TYPEFACE, property, category, step]))[0]
  return found ? valueIn(found.leaf, mode).value : '—'
}

function fontOf(category: string, mode: string) {
  const found = leaves(node([TYPEFACE, 'font-family', category]))[0]
  return found ? String(valueIn(found.leaf, mode).value) : '—'
}

function StyleTable({ category, weight, mode }: { category: string; weight: string; mode: string }) {
  const names = STYLE_NAMES.filter((name) => name.startsWith(`${category}/${weight}/`))
  return (
    <table className={TABLE} data-typeface={modeAttr(mode)}>
      <caption className={CAPTION}>
        {category}/{weight}{' '}
        <span className={CAPTION_SUB}>
          · {mode} · {fontOf(category, mode)}
        </span>
      </caption>
      <thead>
        <tr>
          {['스타일', 'Text Style 이름', '크기 / 행간'].map((label) => (
            <th key={label} className={HEAD}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {names.map((name) => {
          const step = name.split('/')[2]
          return (
            <tr key={name}>
              <td className={CELL} style={utilityStyle(`text-style-${name.replaceAll('/', '-')}`)} data-style={name}>
                {SAMPLE[mode] ?? SAMPLE[DEFAULT_MODE]}
              </td>
              <td className={CELL}>
                <span className={LABEL}>{name}</span>
              </td>
              <td className={`${CELL} ${SUB}`}>
                {String(metric('font-size', category, step, mode))} / {String(metric('line-height', category, step, mode))}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** 카테고리 하나 — 굵기마다 표 하나. `modes` 를 주면 모드마다 다시 (display 의 언어별 글꼴). */
function CategoryTables({ category, modes = [DEFAULT_MODE] }: { category: string; modes?: string[] }) {
  return (
    <div className="flex flex-wrap items-start gap-global-spacing-24">
      {modes.flatMap((mode) =>
        weightsOf(category).map((weight) => <StyleTable key={`${mode}/${weight}`} category={category} weight={weight} mode={mode} />),
      )}
    </div>
  )
}

const meta = {
  title: 'Foundations/Typography',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: GUIDE } },
    design: { type: 'figma', url: figmaNode('3558-50371') },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** 카테고리마다 어디에 쓰는지 — Figma `Typography` 페이지의 같은 표 옆에 같은 문장을 둔다. 한쪽을 고치면 다른 쪽도 고친다. */
const USAGE = {
  display: '가장 큰 제목. `bold` 만 있고, 언어마다 글꼴이 다르다.',
  headline: '제목. `bold` 만 있다.',
  body: '본문과 UI 글자. 강조 정도에 따라 `regular`·`medium`·`bold` 중에서 고른다.',
  magazine: '에디토리얼 느낌의 세리프 글자. `regular`·`bold`.',
}

const usage = (category: keyof typeof USAGE, note?: string) => ({
  docs: { description: { story: note ? `${USAGE[category]}\n\n${note}` : USAGE[category] } },
})

export const Display: Story = {
  parameters: usage('display', '언어마다 글꼴과 크기가 다르다. 표마다 그 언어 모드를 걸었다.'),
  render: () => <CategoryTables category="display" modes={APP_MODES} />,
  play: async ({ canvasElement }) => {
    // 예시 글자에 그 스타일의 5속성이 걸려 있다
    const sample = canvasElement.querySelector<HTMLElement>('[data-style="display/bold/d1"]')!
    for (const prop of ['fontFamily', 'fontWeight', 'fontSize', 'lineHeight', 'letterSpacing'] as const) {
      await expect(sample.style[prop]).not.toBe('')
    }
  },
}

export const Headline: Story = { parameters: usage('headline'), render: () => <CategoryTables category="headline" /> }
export const Body: Story = { parameters: usage('body'), render: () => <CategoryTables category="body" /> }
export const Magazine: Story = { parameters: usage('magazine'), render: () => <CategoryTables category="magazine" /> }
