import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `icon-frame-magazine` 의 크기 단계 — Figma `icon-frame` 컬렉션 모드 이름 그대로다.
 * magazine Text Style 이 m1~m3 까지만 있으므로 `size-1`~`size-3` 만 허용한다 (icon-frame-rule.md §5).
 * `size-4` 이상은 Figma 값이 0 인 빈 모드다.
 */
export type IconFrameMagazineSize = 'size-1' | 'size-2' | 'size-3'

/**
 * `icon-frame-magazine` — magazine 텍스트 옆에 놓는 아이콘 프레임.
 *
 * 바깥 프레임 높이 = 짝지어진 magazine 텍스트의 줄높이(`icon-line-height/magazine`),
 * 안쪽 icon-wrap = 아이콘 크기(`icon-size/magazine`). 색은 갖지 않는다 — 아이콘은 `currentColor` 를 따른다.
 */
export interface IconFrameMagazineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * 넣을 아이콘 (Figma instance swap 속성 `icon`). `<Glyph name="…" />` 가 기본이고, Figma `icon` 교체 목록의 `<CountryFlag />`·`<SocialMediaIcons />`·`<PaymentMethod />`·`<MichelinStar />`·`<MichelinBadge />`·`<BibGourmand />` 도 넣을 수 있다.
   * icon-wrap 높이를 채우고 색은 `currentColor` 를 따른다.
   */
  icon: ReactNode
  /**
   * 짝지어진 magazine 텍스트의 스텝 번호와 같게 준다 — m2 옆이면 `size-2`.
   * 주지 않으면 가장 가까운 바깥 `data-icon-scale` 을 물려받고, 바깥에도 없으면 `size-1` 값이다.
   * 바깥 모드가 `size-4` 이상이면 크기가 0 이 되므로, 바깥 모드가 그럴 수 있는 자리에서는 직접 준다.
   */
  size?: IconFrameMagazineSize
}
