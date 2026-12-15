import { GLYPHS } from '@/assets/icons/manifest'
import type { GlyphCategory } from '@/assets/icons/manifest'
import { a11yProps, parseSvg, scopeIds, useSvgScope } from '@/lib/inline-svg'
import type { GlyphName, GlyphProps } from './types'

/** src/assets/icons/{system,travel}/*.svg — 파일 내용 그대로 (`?raw`). */
const FILES = import.meta.glob<string>('../../../assets/icons/{system,travel}/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const CATEGORY = Object.fromEntries(
  (Object.entries(GLYPHS) as Array<[GlyphCategory, readonly GlyphName[]]>).flatMap(([cat, names]) => names.map((n) => [n, cat])),
) as Record<GlyphName, GlyphCategory>

/*
 * 레이어 색 덮어쓰기 — 파일의 fill 은 Figma 가 라이트 모드 값으로 굳힌 것이라 쓰지 않는다.
 * positive·negative 는 `<path id="…">` 하나이거나 `<g id="…">` 안의 path 들이다 (icons-build.mjs 가 이 두 모양만 통과시킨다).
 * path 마다 fill 속성이 있어서 g 에 색을 걸면 상속되지 않으므로 path 의 fill 을 style 로 바꾼다.
 */
const PAINT = {
  positive: 'currentColor',
  negative: 'var(--glyph-negative, var(--color-surface-neutral-default-base))',
} as const

const LAYER = /<path id="(positive|negative)"[^>]*\/>|<g id="(positive|negative)">[\s\S]*?<\/g>/g

/*
 * positive 위에 같은 모양을 한 장 더 얹는다 — Figma 에서 positive fill 위에 색을 한 겹 더 쌓는 것과 같다
 * (예: btn-ghost 눌림의 `state/pressed/on-dark`). 색은 `--glyph-positive-overlay`, 없으면 투명이라 보이지 않는다.
 * 복사본에는 id 를 남기지 않는다 (같은 id 가 둘이 되지 않게).
 */
const OVERLAY = 'var(--glyph-positive-overlay, transparent)'

function paint(inner: string): string {
  return inner.replace(LAYER, (block, a?: keyof typeof PAINT, b?: keyof typeof PAINT) => {
    const layer = (a ?? b)!
    const painted = block.replace(/ fill="[^"]*"/g, ` style="fill:${PAINT[layer]}"`)
    if (layer !== 'positive') return painted
    const overlay = block.replace(/ id="[^"]*"/g, '').replace(/ fill="[^"]*"/g, ` style="fill:${OVERLAY}"`)
    return painted + overlay
  })
}

const painted = new Map<GlyphName, { attrs: Record<string, string>; inner: string }>()

function load(name: GlyphName) {
  const hit = painted.get(name)
  if (hit) return hit
  const raw = FILES[`../../../assets/icons/${CATEGORY[name]}/${name}.svg`]
  if (raw == null) throw new Error(`Glyph: "${name}" 파일이 없습니다 — npm run icons:build`)
  const { attrs, inner } = parseSvg(raw)
  const value = { attrs, inner: paint(inner) }
  painted.set(name, value)
  return value
}

/**
 * UI 에 직접 적용할 수 없는 아이콘 글리프입니다.
 * - 디자인에 아이콘을 넣을 때는 반드시 아이콘 크기가 정의된 icon-frame 컴포넌트를 사용합니다.
 */
export function Glyph({ name, ...rest }: GlyphProps) {
  const scope = useSvgScope()
  const { attrs, inner } = load(name)
  return (
    <svg
      {...attrs}
      {...a11yProps(rest)}
      {...rest}
      data-glyph={name}
      dangerouslySetInnerHTML={{ __html: scopeIds(inner, scope) }}
    />
  )
}
