import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `icon-frame-standalone` 의 크기 단계 — Figma `icon-frame` 컬렉션 모드 이름 그대로다.
 * 짝지어진 텍스트가 없어서 컬렉션의 모든 모드 `size-1`~`size-9` 를 쓴다 (icon-frame-rule.md §5).
 * 숫자가 커질수록 작아진다.
 */
export type IconFrameStandaloneSize =
  | 'size-1'
  | 'size-2'
  | 'size-3'
  | 'size-4'
  | 'size-5'
  | 'size-6'
  | 'size-7'
  | 'size-8'
  | 'size-9'

/**
 * `icon-frame-standalone` — 텍스트 없이 단독으로 놓는 아이콘 프레임 (아이콘 버튼, 컨테이너 아이콘 등).
 *
 * 바깥 프레임 높이 = `icon-line-height/standalone`, 안쪽 icon-wrap = `icon-size/standalone`.
 * 색은 갖지 않는다 — 아이콘은 `currentColor` 를 따른다.
 */
export interface IconFrameStandaloneProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * 넣을 아이콘 (Figma instance swap 속성 `icon`). `<Glyph name="…" />` 가 기본이고, Figma `icon` 교체 목록의 `<CountryFlag />`·`<SocialMediaIcons />`·`<PaymentMethod />`·`<MichelinStar />`·`<MichelinBadge />`·`<BibGourmand />` 도 넣을 수 있다.
   * icon-wrap 높이를 채우고 색은 `currentColor` 를 따른다.
   */
  icon: ReactNode
  /**
   * 배치 문맥(버튼 크기, 화면 밀도)에 맞춰 고른다.
   * 주지 않으면 가장 가까운 바깥 `data-icon-scale` 을 물려받고, 바깥에도 없으면 `size-1` 값이다.
   */
  size?: IconFrameStandaloneSize
}
