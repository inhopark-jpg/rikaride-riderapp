import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `.skeleton/contained-icon` — 원형 면 안에 `icon-frame-standalone` 하나를 담는 형태만 정의한다.
 *
 * 형태: 사방 padding `spacing/global/spacing-8`, radius `radius/global/radius-full`,
 * 안쪽 아이콘 프레임은 icon-frame 모드 `size-4` 고정 (Figma 에서 프레임에 모드가 지정되어 있다).
 *
 * 스켈레톤은 색상을 소유하지 않는다 (component-structure-rule.md §1).
 * 면색과 아이콘색은 이 컴포넌트를 쓰는 템플릿이 `className` 으로 주입한다 — 아이콘은 `currentColor` 를 따른다.
 */
export interface SkeletonContainedIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 넣을 아이콘. Figma 템플릿이 노출한 중첩 `icon-frame-standalone` 의 `icon` 속성이다. `<Glyph name="…" />` 가 기본이고, Figma `icon` 교체 목록의 `<CountryFlag />`·`<SocialMediaIcons />`·`<PaymentMethod />`·`<MichelinStar />`·`<MichelinBadge />`·`<BibGourmand />` 도 넣을 수 있다. */
  icon: ReactNode
}
