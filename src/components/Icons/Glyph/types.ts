import type { SVGProps } from 'react'
import type { GlyphCategory, GlyphName } from '@/assets/icons/manifest'

export type { GlyphCategory, GlyphName }

/**
 * 한 색 글리프 — Figma Icons 페이지 `system`·`travel` 섹션의 컴포넌트 196개 (icon-frame-rule.md 의 슬롯 아이콘).
 *
 * 글리프마다 Figma 컴포넌트가 따로 있지만 코드에서는 이 컴포넌트 하나가 `name` 으로 고른다.
 * 색은 갖지 않는다.
 * - positive 레이어 = `currentColor` (부모 글자색. Figma 바인딩 `inner/neutral/default/base` 는 부모가 정한다)
 * - negative 레이어 = CSS 변수 `--glyph-negative`, 없으면 `--color-surface-neutral-default-base`
 *   (color-token-rule.md §6 — 글리프가 놓인 면의 불투명 색. 면을 가진 컴포넌트가 이 변수를 건다)
 *
 * 크기는 파일의 width/height(16, 일부 8×16)가 기본이고, icon-wrap 안에서는 `*:size-full` 로 채운다.
 */
export interface GlyphProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML' | 'name'> {
  /** Figma 컴포넌트 이름 그대로. 목록: `GLYPHS` (src/assets/icons/manifest.ts) */
  name: GlyphName
}
