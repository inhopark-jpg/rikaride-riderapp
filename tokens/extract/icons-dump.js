/**
 * icons-dump.js — Figma Icons 페이지의 아이콘을 내보내는 Plugin API 스니펫 (use_figma MCP 로 실행)
 *
 * node 로 직접 실행하지 않습니다. 아래 함수의 **본문**을 `use_figma` 에 넘기고, 반환된 JSON 을
 * 그대로 tokens/extract/raw/icons/ 아래에 저장한 뒤 `npm run icons:build` 로 변환합니다.
 * 절차와 파일 이름은 tokens/extract/README.md 「아이콘」 을 보세요.
 *
 * ⚠️ 왜 잘라서 받는가
 *   use_figma 응답은 48,000 바이트를 넘으면 실패합니다. 그래서 dumpSvg 는 MAX_BYTES 까지만 담고
 *   `next` (다음 시작 번호)를 돌려줍니다. next 가 null 이 될 때까지 START 를 바꿔 반복하세요.
 *
 * ⚠️ 왜 hash 를 같이 받는가
 *   응답을 파일로 옮기는 과정에서 글자 하나라도 바뀌면 아이콘이 깨집니다. Figma 안에서 계산한
 *   hash(FNV-1a 32bit) 를 함께 받아 두면, icons-build.mjs 가 저장된 SVG 와 대조해서 어긋난 항목을
 *   찾아냅니다. 어긋나면 그 묶음만 다시 받으세요.
 *
 * 대상 섹션 (Icons 페이지 > icons > building-block):
 *   107:269  system (source: IBM)    107:952  travel (source: IBM)
 *   107:1255 flag                    107:3250 social media icons
 *   167:2798 payment-method          107:1189 michellin-stars
 */

/* ---------------------------------------------------------------------------
 * meta — 섹션 하나의 컴포넌트 목록과 색·이미지 정보 (SVG 없음, 작음)
 *
 * items 는 [id, 이름, 너비, 높이]. vars 는 `{fills|strokes}:{변수 이름 또는 paint 종류}@{레이어}` 집계.
 *
 * SECTION_ID 를 바꿔 섹션마다 한 번씩 실행 → raw/icons/meta.{섹션 id}.json
 * (섹션 id 의 `:` 는 `-` 로: meta.107-269.json)
 * ------------------------------------------------------------------------ */
export const meta = async () => {
  const SECTION_ID = '__SECTION_ID__'

  const page = await figma.getNodeByIdAsync('107:254')
  await figma.setCurrentPageAsync(page)
  const sec = await figma.getNodeByIdAsync(SECTION_ID)
  const comps = []
  for (const c of sec.children) {
    if (c.type === 'COMPONENT') comps.push(c)
    else if (c.type === 'COMPONENT_SET') comps.push(...c.children.filter((k) => k.type === 'COMPONENT'))
  }
  const names = {}
  const vname = async (id) => {
    if (!id) return null
    if (!(id in names)) names[id] = (await figma.variables.getVariableByIdAsync(id))?.name ?? null
    return names[id]
  }
  const round = (n) => Math.round(n * 1000) / 1000
  // 응답 크기 때문에 항목별로는 id·이름·크기만 담고, 색 바인딩은 섹션 전체 집계로 돌려준다.
  const items = []
  const vars = {}
  const negativeShown = []
  const imageItems = []
  for (const c of comps) {
    const ox = c.absoluteTransform[0][2]
    const oy = c.absoluteTransform[1][2]
    const images = []
    for (const n of [c, ...c.findAll(() => true)]) {
      for (const key of ['fills', 'strokes']) {
        if (!(key in n) || !Array.isArray(n[key])) continue
        for (const p of n[key]) {
          if (p.visible === false) continue
          if (p.type === 'IMAGE') {
            images.push({ id: n.id, name: n.name, x: round(n.absoluteTransform[0][2] - ox), y: round(n.absoluteTransform[1][2] - oy), w: round(n.width), h: round(n.height), scaleMode: p.scaleMode })
          }
          const v = await vname(p.boundVariables?.color?.id)
          const tag = `${key}:${v ?? p.type}@${n === c ? '(root)' : n.parent === c ? n.name : '(deep)'}${p.opacity !== 1 ? ` op=${round(p.opacity)}` : ''}`
          vars[tag] = (vars[tag] || 0) + 1
        }
      }
    }
    items.push([c.id, c.name, round(c.width), round(c.height)])
    // 한 색 글리프 — negative 는 보통 투명도 0 으로 꺼져 있다. 켜져 있는 것만 이름을 모은다.
    const neg = c.children.find((k) => k.name === 'negative')
    if (neg && neg.visible && neg.opacity > 0) negativeShown.push(c.name)
    // 이미지 fill 이 있는 컴포넌트(결제수단·미쉐린) — 이미지 노드와 바로 아래 면의 위치를 기록한다
    if (images.length) {
      const boxes = []
      for (const k of c.children) {
        const fill = Array.isArray(k.fills) ? k.fills.find((p) => p.visible !== false && p.type === 'SOLID') : null
        boxes.push({
          id: k.id,
          name: k.name,
          x: round(k.x),
          y: round(k.y),
          w: round(k.width),
          h: round(k.height),
          r: 'cornerRadius' in k && typeof k.cornerRadius === 'number' ? round(k.cornerRadius) : null,
          fillVar: fill ? await vname(fill.boundVariables?.color?.id) : null,
          fillOpacity: fill ? round(fill.opacity) : null,
        })
      }
      imageItems.push({ id: c.id, name: c.name, images, boxes })
    }
  }
  const sets = sec.children
    .filter((c) => c.type === 'COMPONENT_SET')
    .map((s) => ({
      id: s.id,
      name: s.name,
      props: Object.fromEntries(Object.entries(s.componentPropertyDefinitions).map(([k, v]) => [k, { options: v.variantOptions ?? null, default: v.defaultValue }])),
    }))
  return { section: { id: sec.id, name: sec.name }, total: items.length, sets, vars, negativeShown, imageItems, items }
}

/* ---------------------------------------------------------------------------
 * dumpSvg — 섹션 하나의 SVG 내보내기를 MAX_BYTES 까지
 *
 * SECTION_ID·START 를 바꿔 실행 → raw/icons/svg.{섹션 id}.{START}.json
 * 반환의 next 가 null 이 아니면 START = next 로 다시 실행한다.
 * 이미지 fill 이 있는 컴포넌트는 건너뛴다 (PNG 로 따로 받는다 — README 참고).
 * ------------------------------------------------------------------------ */
export const dumpSvg = async () => {
  const SECTION_ID = '__SECTION_ID__'
  const START = 0
  const MAX_BYTES = 44000

  const page = await figma.getNodeByIdAsync('107:254')
  await figma.setCurrentPageAsync(page)
  const sec = await figma.getNodeByIdAsync(SECTION_ID)
  const comps = []
  for (const c of sec.children) {
    if (c.type === 'COMPONENT') comps.push(c)
    else if (c.type === 'COMPONENT_SET') comps.push(...c.children.filter((k) => k.type === 'COMPONENT'))
  }
  const hasImage = (c) =>
    [c, ...c.findAll(() => true)].some((n) => Array.isArray(n.fills) && n.fills.some((p) => p.type === 'IMAGE' && p.visible !== false))
  const fnv = (s) => {
    let h = 0x811c9dc5
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 0x01000193) >>> 0
    }
    return h.toString(16).padStart(8, '0')
  }
  // 응답을 줄이기 위한 되돌릴 수 있는 압축: 이 묶음 안에서 이미 나온 긴 path d 값(60자 이상)은
  // `d="@k"` 로 적는다. k 는 그 값이 처음 나온 순서(0부터)다. icons-build.mjs 가 같은 순서로 풀고,
  // hash 는 풀기 전 원본 SVG 로 계산했으므로 풀어 낸 결과가 원본과 같은지 확인된다.
  const seen = new Map()
  const pack = (svg) =>
    svg.replace(/ d="([^"]{60,})"/g, (m, d) => {
      if (seen.has(d)) return ` d="@${seen.get(d)}"`
      seen.set(d, seen.size)
      return m
    })
  const items = []
  let bytes = 200
  let next = null
  for (let i = START; i < comps.length; i++) {
    const c = comps[i]
    if (hasImage(c)) continue
    const raw = await c.exportAsync({ format: 'SVG_STRING', svgIdAttribute: true })
    const item = { id: c.id, name: c.name, hash: fnv(raw), svg: pack(raw) }
    const size = JSON.stringify(item).length + 1
    if (items.length && bytes + size > MAX_BYTES) {
      next = i
      break
    }
    bytes += size
    items.push(item)
  }
  return { section: { id: sec.id, name: sec.name }, total: comps.length, start: START, next, items }
}
