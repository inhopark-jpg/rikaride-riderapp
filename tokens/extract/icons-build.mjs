#!/usr/bin/env node
/**
 * icons-build.mjs — raw/icons/ (icons-dump.js 로 받은 원본) → src/assets/icons/** + manifest.ts
 *
 *   node tokens/extract/icons-build.mjs          (= npm run icons:build)
 *   node tokens/extract/icons-build.mjs --check  파일을 쓰지 않고, 쓰면 바뀔 파일만 출력한다 (바뀌면 종료 코드 1)
 *
 * 하는 일
 *   1. 묶음 파일(svg.*.json)을 풀고, Figma 안에서 계산한 hash 와 대조한다. 하나라도 어긋나면 멈춘다.
 *   2. 섹션마다 START→next 가 0 부터 null 까지 빈틈없이 이어졌는지, 개수가 meta 와 같은지 확인한다.
 *   3. 구조가 코드의 전제(아래 validate*)와 맞는지 확인한다. 안 맞으면 멈춘다 — 억지로 고치지 않는다.
 *   4. 파일을 쓴다. 내용이 같으면 건드리지 않고, 출력 폴더에 남은 옛 파일은 지운다.
 *
 * 출력
 *   src/assets/icons/system/{name}.svg   한 색 글리프 — 아래 「글리프 정리」 두 가지만 바꾼다
 *   src/assets/icons/travel/{name}.svg   〃
 *   src/assets/icons/flags/{CODE}.svg    Figma 내보내기 그대로
 *   src/assets/icons/social/{slug}.svg · {slug}.flat.svg   〃
 *   src/assets/icons/michelin/bib-gourmand.svg             〃
 *   src/assets/icons/michelin/{name}.png · payment/{slug}.png   raw/icons/png/ 복사 (PNG 3배)
 *   src/assets/icons/manifest.ts         이름·코드 목록과 배치 숫자. 색 값은 넣지 않는다
 *
 * 글리프 정리 (dev 인스펙터 예시 `<path id="positive" … fill="#090B0D" class="fill"/>` 쪽으로)
 *   - 프레임 전체를 덮는 clip-path(`<rect width=W height=H fill="white"/>`) 와 그 <defs> 를 뺀다.
 *     자르는 영역이 viewBox 와 같아서 보이는 결과가 같다. 다른 모양의 clip 이면 멈춘다.
 *   - positive·negative 안의 <path> 에 class="fill" 을 붙인다.
 *   그 밖의 글자(id, fill 원래 값, d)는 그대로 둔다. 두 가지를 되돌리면 Figma 원본과 같은지 여기서 확인한다.
 */

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const RAW = join(ROOT, 'tokens/extract/raw/icons')
const OUT = join(ROOT, 'src/assets/icons')
const CHECK = process.argv.includes('--check')
const FIGMA_FILE = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App'

const SECTIONS = {
  system: '107:269',
  travel: '107:952',
  flag: '107:1255',
  social: '107:3250',
  payment: '167:2798',
  michelin: '107:1189',
}

const errors = []
const fail = (msg) => errors.push(msg)
const stopIfErrors = (stage) => {
  if (!errors.length) return
  console.error(`\n✖ ${stage} — ${errors.length}건\n`)
  for (const e of errors.slice(0, 40)) console.error('  ' + e)
  if (errors.length > 40) console.error(`  … 외 ${errors.length - 40}건`)
  process.exit(1)
}

const fnv = (s) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

/* ── 1·2. 원본 읽기 ─────────────────────────────────────────────────────── */

if (!existsSync(RAW)) {
  console.error(`✖ ${RAW} 가 없습니다. tokens/extract/README.md 「아이콘」 순서대로 먼저 받으세요.`)
  process.exit(1)
}

const fileKey = (id) => id.replace(':', '-')
const readJson = (f) => JSON.parse(readFileSync(join(RAW, f), 'utf8'))

const meta = {}
for (const [key, id] of Object.entries(SECTIONS)) {
  const f = `meta.${fileKey(id)}.json`
  if (!existsSync(join(RAW, f))) fail(`${f} 없음 (${key})`)
  else meta[key] = readJson(f)
}
stopIfErrors('meta 파일')

/** 묶음 하나를 푼다. `d="@k"` 는 이 묶음 안에서 k 번째로 처음 나온 60자 이상 d 값이다. */
function unpack(chunk) {
  const seen = []
  return chunk.items.map((it) => {
    const svg = it.svg.replace(/ d="([^"]*)"/g, (m, v) => {
      if (/^@\d+$/.test(v)) return ` d="${seen[+v.slice(1)]}"`
      if (v.length >= 60 && !seen.includes(v)) seen.push(v)
      return m
    })
    return { ...it, svg }
  })
}

/** 섹션의 SVG 항목 전부 (Figma 순서). */
const svgs = {}
for (const [key, id] of Object.entries(SECTIONS)) {
  const prefix = `svg.${fileKey(id)}.`
  const chunks = readdirSync(RAW)
    .filter((f) => f.startsWith(prefix) && f.endsWith('.json'))
    .map((f) => ({ f, ...readJson(f) }))
    .sort((a, b) => a.start - b.start)
  const expected = meta[key].total - meta[key].imageItems.length
  if (expected === 0) {
    svgs[key] = []
    continue
  }
  // START→next 사슬: 0 에서 시작해 앞 묶음의 next 가 다음 묶음의 start, 마지막은 null
  let at = 0
  const items = []
  for (const c of chunks) {
    if (c.start !== at) fail(`${key}: ${c.f} 의 start ${c.start} — ${at} 부터 받아야 합니다 (빠지거나 겹친 묶음)`)
    for (const it of unpack(c)) {
      if (fnv(it.svg) !== it.hash) fail(`${key}: ${c.f} 의 ${it.name} (${it.id}) hash 불일치 — 이 묶음을 다시 받으세요`)
      items.push(it)
    }
    at = c.next
  }
  if (at !== null) fail(`${key}: 마지막 묶음의 next 가 ${at} — 그 번호부터 더 받아야 합니다`)
  if (items.length !== expected) fail(`${key}: SVG ${items.length}개 — meta 기준 ${expected}개여야 합니다`)
  const metaIds = meta[key].items.map((m) => m[0]).filter((x) => !meta[key].imageItems.some((im) => im.id === x))
  const gotIds = items.map((it) => it.id)
  if (JSON.stringify(metaIds) !== JSON.stringify(gotIds)) fail(`${key}: 받은 순서·id 가 meta 와 다릅니다`)
  svgs[key] = items
}
stopIfErrors('원본 대조')

/* ── 3. 구조 확인 + 4. 출력 내용 만들기 ──────────────────────────────────── */

/** path → 내용. 마지막에 한꺼번에 쓴다. */
const outputs = new Map()
const put = (rel, content) => {
  if (outputs.has(rel)) fail(`출력 경로가 겹칩니다: ${rel}`)
  outputs.set(rel, content)
}

const ROOT_TAG = /^<svg width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)" viewBox="0 0 \1 \2" fill="none" xmlns="http:\/\/www\.w3\.org\/2000\/svg">\n/

// 한 색 글리프 ------------------------------------------------------------
const POSITIVE_FILL = '#090B0D' // Figma 가 positive(inner/neutral/default/base)를 라이트 값으로 굳혀 내보낸 값
const NEGATIVE_FILL = 'white' //   negative(surface/neutral/default/base) 〃
const glyphs = { system: [], travel: [] }
const glyphNodes = {}
const glyphNegative = []
let clipRemoved = 0

function normalizeGlyph(name, raw) {
  const where = `글리프 ${name}`
  const m = raw.match(ROOT_TAG)
  if (!m) return fail(`${where}: 루트 <svg> 모양이 다릅니다`)
  const [w, h] = [m[1], m[2]]
  let svg = raw
  // 프레임 전체 clip 제거
  const clipRe = new RegExp(
    `^(<svg [^\\n]*>\\n<g id="${escapeRe(name)}") clip-path="url\\(#(clip0_[0-9_]+)\\)">\\n([\\s\\S]*)</g>\\n<defs>\\n<clipPath id="\\2">\\n<rect width="${w}" height="${h}" fill="white"/>\\n</clipPath>\\n</defs>\\n</svg>\\n$`,
  )
  const cm = svg.match(clipRe)
  if (cm) {
    svg = `${cm[1]}>\n${cm[3]}</g>\n</svg>\n`
    clipRemoved++
  } else if (/clip-path|<clipPath|<defs/.test(svg)) {
    return fail(`${where}: 프레임 전체가 아닌 clip/defs 가 있습니다`)
  }
  // 허용하는 모양: <g id=name> 안에 positive(path 또는 g>path*), negative(선택, 같은 모양)
  const body = svg.match(new RegExp(`^<svg [^\\n]*>\\n<g id="${escapeRe(name)}">\\n([\\s\\S]*)</g>\\n</svg>\\n$`))
  if (!body) return fail(`${where}: <g id="${name}"> 한 겹 구조가 아닙니다`)
  const layers = [...body[1].matchAll(/<path id="(positive|negative)"[^>]*\/>\n|<g id="(positive|negative)">\n((?:<path [^>]*\/>\n)+)<\/g>\n/g)]
  const rest = layers.reduce((s, l) => s.replace(l[0], ''), body[1])
  if (rest !== '') return fail(`${where}: positive/negative 밖에 다른 요소가 있습니다: ${rest.slice(0, 80)}`)
  const ids = layers.map((l) => l[1] ?? l[2])
  if (ids[0] !== 'positive' || ids.filter((x) => x === 'positive').length !== 1 || ids.filter((x) => x === 'negative').length > 1)
    return fail(`${where}: positive 1개(맨 앞) + negative 0~1개여야 합니다 (${ids.join(',')})`)
  for (const l of layers) {
    const id = l[1] ?? l[2]
    const want = id === 'positive' ? POSITIVE_FILL : NEGATIVE_FILL
    for (const f of l[0].matchAll(/ fill="([^"]*)"/g)) if (f[1] !== want) return fail(`${where}: ${id} 의 fill ${f[1]} (예상 ${want})`)
  }
  if (ids.includes('negative')) glyphNegative.push(name)
  // positive·negative 안의 path 에 class="fill"
  svg = svg.replace(/<path (id="(?:positive|negative)" )?([^>]*?)\/>/g, (s, idAttr, attrs) => `<path ${idAttr ?? ''}${attrs} class="fill"/>`)
  // 되돌리면 원본과 같은가 (clip 이 있던 경우는 clip 만 다시 씌워서 비교)
  const undone = svg.replace(/ class="fill"/g, '')
  const rawNoClip = cm ? `${cm[1]}>\n${cm[3]}</g>\n</svg>\n` : raw
  if (undone !== rawNoClip) return fail(`${where}: 정리 결과를 되돌려도 원본과 다릅니다 (정리 규칙 확인 필요)`)
  return svg
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

for (const cat of ['system', 'travel']) {
  for (const it of svgs[cat]) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(it.name)) fail(`글리프 이름 ${it.name}: 파일 이름으로 쓸 수 없는 글자`)
    if (glyphNodes[it.name]) fail(`글리프 이름 ${it.name} 이 ${glyphNodes[it.name]} 과 겹칩니다`)
    glyphNodes[it.name] = it.id
    const svg = normalizeGlyph(it.name, it.svg)
    if (svg) put(`${cat}/${it.name}.svg`, svg)
    glyphs[cat].push(it.name)
  }
}

// 국기 -------------------------------------------------------------------
// 컴포넌트가 모드를 따라가게 덮어쓰는 두 레이어가 정확히 하나씩 있는지 확인한다 (CountryFlag.tsx 가 같은 모양을 찾는다).
//   frame  : depth-1 의 면 — `</mask>` 바로 다음 id 없는 path (inner/neutral/default/base)
//   stroke : depth-1 의 바깥 선 — fill-opacity 0.1 + mask (stroke/neutral/default/lowest, 페인트 투명도 0.1)
const FLAG_FRAME = /<\/mask>\n<path d="[^"]*" fill="#090B0D"\/>\n/g
const FLAG_STROKE = /<path d="[^"]*" fill="#21292A" fill-opacity="0\.1" mask="url\(#path-2-outside-1_[0-9_]+\)"\/>/g
const flagSet = meta.flag.sets.find((s) => s.name === 'country-flag')
const countryCodes = flagSet?.props['country-code']?.options ?? []
const flagNodes = {}
for (const it of svgs.flag) {
  const code = it.name.match(/^country-code=([A-Z]{2}(?:-[A-Z]{2})?)$/)?.[1]
  if (!code) {
    fail(`국기 이름 ${it.name}: country-code=XX 모양이 아닙니다`)
    continue
  }
  if (!ROOT_TAG.test(it.svg)) fail(`국기 ${code}: 루트 <svg> 모양이 다릅니다`)
  if ((it.svg.match(FLAG_FRAME) ?? []).length !== 1) fail(`국기 ${code}: depth-1 면 path 를 정확히 하나 찾지 못했습니다`)
  if ((it.svg.match(FLAG_STROKE) ?? []).length !== 1) fail(`국기 ${code}: depth-1 바깥 선 path 를 정확히 하나 찾지 못했습니다`)
  flagNodes[code] = it.id
  put(`flags/${code}.svg`, it.svg)
}
if (JSON.stringify([...countryCodes].sort()) !== JSON.stringify(Object.keys(flagNodes).sort()))
  fail('국기: country-code 옵션 목록과 받은 컴포넌트가 다릅니다')

// 소셜 -------------------------------------------------------------------
const socialSet = meta.social.sets.find((s) => s.name === 'social-media-icons')
const platforms = socialSet?.props.platform?.options ?? []
const slug = (p) => p.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const socialNodes = {}
for (const it of svgs.social) {
  const m = it.name.match(/^platform=(.+), flat=(true|false)$/)
  if (!m) {
    fail(`소셜 이름 ${it.name}: platform=…, flat=… 모양이 아닙니다`)
    continue
  }
  const [, platform, flat] = m
  if (!platforms.includes(platform)) fail(`소셜 ${platform}: platform 옵션에 없습니다`)
  if (!ROOT_TAG.test(it.svg)) fail(`소셜 ${it.name}: 루트 <svg> 모양이 다릅니다`)
  if (flat === 'true') {
    // flat=true 는 전부 inner/neutral/inverse/base 한 색 — 컴포넌트가 currentColor 로 바꾼다
    const fills = [...it.svg.matchAll(/ fill="([^"]*)"/g)].map((f) => f[1]).filter((f) => f !== 'none')
    const bad = fills.filter((f) => f !== 'white')
    // clipPath 의 <rect fill="white"> 도 white 라 위 검사로 함께 통과한다
    if (bad.length || /Gradient|stroke=/.test(it.svg)) fail(`소셜 ${it.name}: white 한 색이 아닙니다 (${bad.join(',')})`)
  }
  ;(socialNodes[platform] ??= {})[flat === 'true' ? 'flat' : 'color'] = it.id
  put(`social/${slug(platform)}${flat === 'true' ? '.flat' : ''}.svg`, it.svg)
}
for (const p of platforms) if (!socialNodes[p]?.flat || !socialNodes[p]?.color) fail(`소셜 ${p}: flat true/false 둘 다 있어야 합니다`)
if (new Set(platforms.map(slug)).size !== platforms.length) fail('소셜: 파일 이름(slug)이 겹칩니다')

// 미쉐린 -----------------------------------------------------------------
const michelinNodes = {}
for (const [id, name] of meta.michelin.items.map((m) => [m[0], m[1]])) michelinNodes[name] = id
for (const it of svgs.michelin) {
  if (it.name !== 'bib-gourmand') fail(`미쉐린: 예상하지 않은 SVG ${it.name}`)
  put(`michelin/${it.name}.svg`, it.svg)
}
const michelinImages = meta.michelin.imageItems.map((im) => im.name)
for (const name of michelinImages) copyPng(`michelin.${name}.png`, `michelin/${name}.png`)

// 결제수단 ---------------------------------------------------------------
const paymentSet = meta.payment.sets.find((s) => s.name === 'payment-method')
const paymentTypes = paymentSet?.props.type?.options ?? []
const payment = {}
for (const im of meta.payment.imageItems) {
  const type = im.name.match(/^type=(.+)$/)?.[1]
  const frame = im.boxes.find((b) => b.name === 'depth-1')
  const logo = im.images[0]
  if (!type || !frame || im.images.length !== 1) {
    fail(`결제수단 ${im.name}: depth-1 면 1개 + 이미지 1개 구조가 아닙니다`)
    continue
  }
  if (frame.fillVar !== 'surface/neutral/inverse/high') fail(`결제수단 ${type}: depth-1 면 변수가 ${frame.fillVar} (코드는 surface/neutral/inverse/high 전제)`)
  const size = meta.payment.items.find((m) => m[0] === im.id)
  payment[type] = {
    node: im.id,
    file: `${slug(type)}.png`,
    size: { w: size[2], h: size[3] },
    frame: { x: frame.x, y: frame.y, w: frame.w, h: frame.h, r: frame.r, opacity: frame.fillOpacity },
    logo: { x: logo.x, y: logo.y, w: logo.w, h: logo.h },
  }
  copyPng(`payment.${type}.png`, `payment/${slug(type)}.png`)
}
if (JSON.stringify([...paymentTypes].sort()) !== JSON.stringify(Object.keys(payment).sort())) fail('결제수단: type 옵션과 받은 컴포넌트가 다릅니다')

function copyPng(from, to) {
  const src = join(RAW, 'png', from)
  if (!existsSync(src)) return fail(`PNG 없음: raw/icons/png/${from}`)
  const buf = readFileSync(src)
  if (buf.subarray(1, 4).toString() !== 'PNG') return fail(`PNG 아님: ${from}`)
  put(to, buf)
}

const sizeOf = (key, name) => {
  const m = meta[key].items.find((x) => x[1] === name)
  return { w: m[2], h: m[3] }
}

stopIfErrors('구조 확인')

/* ── manifest.ts ────────────────────────────────────────────────────────── */

const j = (v) => JSON.stringify(v)
const lines = (arr, indent = '  ') => arr.map((v) => `${indent}${j(v)},`).join('\n')
const manifest = `/*
 * 자동 생성물 — tokens/extract/icons-build.mjs 가 만든다. 직접 고치지 말고 \`npm run icons:build\` 를 다시 실행한다.
 * 원본: Figma ${FIGMA_FILE} Icons 페이지 (섹션 id 는 아래 ICON_SECTIONS).
 * 색 값은 넣지 않는다 — 색은 SVG/PNG 파일 안(여러 색) 또는 컴포넌트의 토큰(한 색)에만 있다.
 */

/** Figma 섹션 노드 id. 스토리의 design 링크에 쓴다. */
export const ICON_SECTIONS = ${j(SECTIONS)} as const

/** 한 색 글리프 이름 — 분류(Figma 섹션)별, Figma 순서. 파일: src/assets/icons/{분류}/{이름}.svg */
export const GLYPHS = {
${Object.entries(glyphs)
  .map(([cat, names]) => `  ${cat}: [\n${lines(names, '    ')}\n  ],`)
  .join('\n')}
} as const

export type GlyphCategory = keyof typeof GLYPHS
export type GlyphName = (typeof GLYPHS)[GlyphCategory][number]

/** 글리프 이름 → Figma 컴포넌트 노드 id */
export const GLYPH_NODES: Record<GlyphName, string> = ${j(glyphNodes)}

/** negative 레이어가 보이는(투명도 1) 글리프. 나머지는 negative 가 투명도 0 이라 내보내기에 없다. */
export const GLYPHS_WITH_NEGATIVE = [
${lines(glyphNegative)}
] as const satisfies readonly GlyphName[]

/** \`country-flag\` 의 country-code 옵션 (Figma 순서). 파일: flags/{코드}.svg */
export const COUNTRY_CODES = [
${lines(countryCodes)}
] as const

export type CountryCode = (typeof COUNTRY_CODES)[number]

export const COUNTRY_FLAG_SET_NODE = ${j(flagSet.id)}
export const COUNTRY_FLAG_NODES: Record<CountryCode, string> = ${j(flagNodes)}

/** 컴포넌트 크기 (Figma). 내보낸 SVG 는 바깥 선 때문에 높이가 올림되어 있을 수 있다. */
export const COUNTRY_FLAG_SIZES: Record<CountryCode, { w: number; h: number }> = ${j(
  Object.fromEntries(Object.keys(flagNodes).map((code) => [code, sizeOf('flag', `country-code=${code}`)])),
)}

/** \`social-media-icons\` 의 platform 옵션 (Figma 순서)과 파일 이름. 파일: social/{slug}.svg · {slug}.flat.svg */
export const SOCIAL_PLATFORMS = [
${lines(platforms.map((p) => ({ platform: p, slug: slug(p) })))}
] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]['platform']

export const SOCIAL_MEDIA_ICONS_SET_NODE = ${j(socialSet.id)}
export const SOCIAL_MEDIA_ICON_NODES: Record<SocialPlatform, { color: string; flat: string }> = ${j(socialNodes)}

/**
 * \`payment-method\` 의 type 옵션별 배치 (Figma 단위 px, 컴포넌트 좌상단 기준).
 * frame = depth-1 면 (surface/neutral/inverse/high, 페인트 투명도 opacity), logo = 로고 이미지 자리 (PNG 3배).
 */
export const PAYMENT_METHODS = ${j(payment)} as const

export type PaymentMethodType = keyof typeof PAYMENT_METHODS
export const PAYMENT_METHOD_TYPES = ${j(paymentTypes)} as const satisfies readonly PaymentMethodType[]
export const PAYMENT_METHOD_SET_NODE = ${j(paymentSet.id)}

/** 미쉐린 컴포넌트 노드 id 와 크기. michelin-star·michelin-badge 는 PNG(3배), bib-gourmand 는 SVG. */
export const MICHELIN = ${j(Object.fromEntries(Object.entries(michelinNodes).map(([name, node]) => [name, { node, ...sizeOf('michelin', name) }])))} as const
`
put('manifest.ts', manifest)

/* ── 쓰기 ──────────────────────────────────────────────────────────────── */

const changed = []
for (const [rel, content] of outputs) {
  const file = join(OUT, rel)
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8')
  if (existsSync(file) && readFileSync(file).equals(buf)) continue
  changed.push(`쓰기 ${rel}`)
  if (!CHECK) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, buf)
  }
}
// 출력 폴더에 남은 옛 파일 (이름이 바뀌었거나 Figma 에서 지워진 아이콘)
for (const dir of ['system', 'travel', 'flags', 'social', 'michelin', 'payment']) {
  const abs = join(OUT, dir)
  if (!existsSync(abs)) continue
  for (const f of readdirSync(abs)) {
    if (outputs.has(`${dir}/${f}`)) continue
    changed.push(`지우기 ${dir}/${f}`)
    if (!CHECK) unlinkSync(join(abs, f))
  }
}

const digest = createHash('sha256')
for (const rel of [...outputs.keys()].sort()) digest.update(rel).update(outputs.get(rel))

console.log(`아이콘 빌드${CHECK ? ' (--check, 쓰지 않음)' : ''}`)
console.log(`  system   ${glyphs.system.length}  (negative 보임 ${glyphNegative.filter((n) => glyphs.system.includes(n)).length})`)
console.log(`  travel   ${glyphs.travel.length}  (negative 보임 ${glyphNegative.filter((n) => glyphs.travel.includes(n)).length})`)
console.log(`  글리프 프레임 clip 제거 ${clipRemoved}`)
console.log(`  flags    ${Object.keys(flagNodes).length}`)
console.log(`  social   ${platforms.length} × 2 = ${svgs.social.length}`)
console.log(`  payment  ${Object.keys(payment).length} (PNG)`)
console.log(`  michelin ${svgs.michelin.length} SVG + ${michelinImages.length} PNG`)
console.log(`  파일 ${outputs.size}개, 내용 sha256 ${digest.digest('hex').slice(0, 16)}`)
console.log(changed.length ? `  바뀜 ${changed.length}:\n    ${changed.slice(0, 20).join('\n    ')}${changed.length > 20 ? `\n    … 외 ${changed.length - 20}` : ''}` : '  바뀐 파일 없음')
if (CHECK && changed.length) process.exit(1)
