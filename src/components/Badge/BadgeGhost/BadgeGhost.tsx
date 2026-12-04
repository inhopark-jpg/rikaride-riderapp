import { _SkeletonBadgeGhost } from '../_SkeletonBadgeGhost'
import type { BadgeGhostProps, BadgeGhostType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 배지는 정적 요소라 interactive 가 아니라 inner 토큰을 쓴다 (color-token-rule.md §3 「최상위 선택」).
 * 면은 없다. 토큰은 Figma 바인딩 그대로다.
 */

/** 글자·아이콘. 아이콘은 글자색(`currentColor`)을 따른다. */
const INNER: Record<BadgeGhostType, string> = {
  brand: 'text-inner-brand-default-base',
  info: 'text-inner-info-default-base',
  warning: 'text-inner-warning-default-base',
  error: 'text-inner-error-default-base',
  success: 'text-inner-success-default-base',
}

/**
 * `badge-ghost` — 면 없이 색 글자·아이콘만 있는 배지.
 *
 * 아이콘 자리에는 `icon-frame-body` 가 들어 있어서 배지 `size` 에 맞춰 아이콘 크기가 정해진다.
 * `leadingIcon` 에는 아이콘만 넘긴다 (`IconFrameBody` 로 감싸지 않는다).
 *
 * ```tsx
 * <BadgeGhost type="success" mainText="완료" leadingIcon={<Glyph name="sprout" />} />
 * ```
 */
export function BadgeGhost({ size = 'md', type = 'brand', className, ...rest }: BadgeGhostProps) {
  return <_SkeletonBadgeGhost {...rest} size={size} className={cx(INNER[type], className)} />
}
