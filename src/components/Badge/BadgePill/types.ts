import type { SkeletonBadgePillProps } from '../_SkeletonBadgePill'

/** `badge-pill` 의 `type` variant. 면·글자색이 그룹별로 갈린다. */
export type BadgePillType = 'brand' | 'info' | 'warning' | 'error' | 'success'

/**
 * `badge-pill` — 색 면이 있는 pill 배지.
 *
 * 형태 prop(`size`)은 스켈레톤 타입을 참조로 파생한다 (design-to-dev-rule.md §5.3).
 * 나머지 표시 요소 prop(텍스트·아이콘·`showLeadingIcon`)은 스켈레톤 것을 그대로 받는다.
 */
export interface BadgePillProps extends Omit<SkeletonBadgePillProps, 'size'> {
  /** 배지 크기. 스켈레톤 `size` 를 그대로 노출한다. `xs` 는 텍스트 없는 점이다. */
  size?: SkeletonBadgePillProps['size']
  /** 색 종류. */
  type?: BadgePillType
}
