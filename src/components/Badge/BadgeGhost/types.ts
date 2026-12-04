import type { SkeletonBadgeGhostProps } from '../_SkeletonBadgeGhost'

/** `badge-ghost` 의 `type` variant. 글자·아이콘 색이 그룹별로 갈린다. */
export type BadgeGhostType = 'brand' | 'info' | 'warning' | 'error' | 'success'

/**
 * `badge-ghost` — 면 없이 색 글자·아이콘만 있는 배지.
 *
 * 형태 prop(`size`)은 스켈레톤 타입을 참조로 파생한다 (design-to-dev-rule.md §5.3).
 * 나머지 표시 요소 prop(텍스트·아이콘·`showLeadingIcon`)은 스켈레톤 것을 그대로 받는다.
 */
export interface BadgeGhostProps extends Omit<SkeletonBadgeGhostProps, 'size'> {
  /** 배지 크기. 스켈레톤 `size` 를 그대로 노출한다. */
  size?: SkeletonBadgeGhostProps['size']
  /** 색 종류. */
  type?: BadgeGhostType
}
