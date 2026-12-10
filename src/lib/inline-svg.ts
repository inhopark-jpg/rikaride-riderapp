import { useId } from 'react'
import type { SVGProps } from 'react'

/*
 * 아이콘 컴포넌트들이 SVG 파일(Vite `?raw`)을 인라인으로 그릴 때 쓰는 공통 도구. 색은 갖지 않는다.
 *
 * 파일 안의 id 는 그대로 문서에 들어가면 겹친다 — 같은 아이콘을 두 번 그리면 `clip0_…`·`path-2-outside-…` 가
 * 둘 생기고, 앞 것이 display:none 이 되면 뒤 것의 `url(#…)` 참조가 깨진다. 글리프 루트 `<g id="map">` 처럼
 * 화면의 다른 id 와 부딪힐 수도 있다. 그래서 그릴 때마다 useId 로 접두어를 붙인다 (파일은 건드리지 않는다).
 */

export interface ParsedSvg {
  /** 루트 `<svg>` 속성 (width, height, viewBox, fill, xmlns) */
  attrs: Record<string, string>
  /** 루트 안쪽 마크업 */
  inner: string
}

const cache = new Map<string, ParsedSvg>()

/** `<svg …>…</svg>` 한 덩어리를 루트 속성과 안쪽으로 나눈다. 같은 문자열은 한 번만 푼다. */
export function parseSvg(raw: string): ParsedSvg {
  const hit = cache.get(raw)
  if (hit) return hit
  const m = raw.match(/^\s*<svg([^>]*)>([\s\S]*)<\/svg>\s*$/)
  if (!m) throw new Error('inline-svg: <svg> 루트를 찾지 못했습니다')
  const attrs: Record<string, string> = {}
  for (const a of m[1].matchAll(/([A-Za-z:-]+)="([^"]*)"/g)) attrs[a[1]] = a[2]
  const parsed = { attrs, inner: m[2] }
  cache.set(raw, parsed)
  return parsed
}

const safe = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, '_')

/** 안쪽 마크업의 id 와 그 참조(`url(#…)`, `href="#…"`)에 같은 접두어를 붙인다. */
export function scopeIds(inner: string, scope: string): string {
  return inner
    .replace(/\sid="([^"]+)"/g, (_, id: string) => ` id="${scope}${safe(id)}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${scope}${safe(id)})`)
    .replace(/href="#([^"]+)"/g, (_, id: string) => `href="#${scope}${safe(id)}"`)
}

/** 인스턴스마다 다른 id 접두어. useId 값의 `:`·`«»` 같은 글자는 url() 안에서 문제가 되지 않게 지운다. */
export function useSvgScope(): string {
  return `${useId().replace(/[^A-Za-z0-9_-]/g, '')}-`
}

/** 인라인 SVG 의 접근성 기본값 — 이름(aria-label/aria-labelledby)이 없으면 장식으로 숨긴다. */
export function a11yProps(props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  const named = props['aria-label'] != null || props['aria-labelledby'] != null
  return named ? { role: 'img', focusable: 'false' } : { 'aria-hidden': true, focusable: 'false' }
}
