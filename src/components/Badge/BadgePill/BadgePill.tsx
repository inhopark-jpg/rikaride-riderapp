import { _SkeletonBadgePill } from '../_SkeletonBadgePill'
import type { BadgePillProps, BadgePillType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 배지는 정적 요소라 interactive 가 아니라 surface·inner 토큰을 쓴다 (color-token-rule.md §3 「최상위 선택」).
 * 토큰은 Figma 바인딩 그대로다.
 */

/** sm~xl — 면과 글자·아이콘. 아이콘은 글자색(`currentColor`)을 따른다. */
const SKIN: Record<BadgePillType, string> = {
  brand: 'bg-surface-brand-inverse-low text-inner-brand-inverse-base',
  info: 'bg-surface-info-default-high text-inner-info-default-base',
  warning: 'bg-surface-warning-default-high text-inner-warning-default-base',
  error: 'bg-surface-error-default-high text-inner-error-default-base',
  success: 'bg-surface-success-default-high text-inner-success-default-base',
}

/** xs(점) — 면만 있다. */
const DOT: Record<BadgePillType, string> = {
  brand: 'bg-surface-brand-inverse-low',
  info: 'bg-surface-info-fixed-deep-base',
  warning: 'bg-surface-warning-fixed-deep-base',
  error: 'bg-surface-error-fixed-deep-base',
  success: 'bg-surface-success-fixed-deep-base',
}

/**
 * `badge-pill` — 색 면이 있는 pill 배지.
 *
 * 아이콘 자리에는 `icon-frame-body` 가 들어 있어서 배지 `size` 에 맞춰 아이콘 크기가 정해진다.
 * `leadingIcon` 에는 아이콘만 넘긴다 (`IconFrameBody` 로 감싸지 않는다).
 *
 * ```tsx
 * <BadgePill type="info" mainText="신규" leadingIcon={<Glyph name="sprout" />} />
 * ```
 */
export function BadgePill({ size = 'md', type = 'brand', className, ...rest }: BadgePillProps) {
  return (
    <_SkeletonBadgePill
      {...rest}
      size={size}
      className={cx(size === 'xs' ? DOT[type] : SKIN[type], className)}
    />
  )
}
