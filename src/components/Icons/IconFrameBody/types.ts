import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `icon-frame-body` 의 크기 단계 — Figma `icon-frame` 컬렉션 모드 이름 그대로다.
 * body Text Style 이 b1~b6 까지 있으므로 `size-1`~`size-6` 만 허용한다 (icon-frame-rule.md §5).
 */
export type IconFrameBodySize = 'size-1' | 'size-2' | 'size-3' | 'size-4' | 'size-5' | 'size-6'

/**
 * `icon-frame-body` — body 텍스트 옆에 놓는 아이콘 프레임.
 *
 * 바깥 프레임 높이 = 짝지어진 body 텍스트의 줄높이(`icon-line-height/body`),
 * 안쪽 icon-wrap = 아이콘 크기(`icon-size/body`). 색은 갖지 않는다 — 아이콘은 `currentColor` 를 따른다.
 */
export interface IconFrameBodyProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * 넣을 아이콘 (Figma instance swap 속성 `icon`). `<Glyph name="…" />` 가 기본이고, Figma `icon` 교체 목록의 `<CountryFlag />`·`<SocialMediaIcons />`·`<PaymentMethod />`·`<MichelinStar />`·`<MichelinBadge />`·`<BibGourmand />` 도 넣을 수 있다.
   * icon-wrap 높이를 채우고 색은 `currentColor` 를 따른다.
   */
  icon: ReactNode
  /**
   * 짝지어진 body 텍스트의 스텝 번호와 같게 준다 — b3 옆이면 `size-3`.
   * 주지 않으면 가장 가까운 바깥 `data-icon-scale` 을 물려받고, 바깥에도 없으면 `size-1` 값이다.
   */
  size?: IconFrameBodySize
}
