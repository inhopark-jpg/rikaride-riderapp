import { _SkeletonContainedIcon } from '../_SkeletonContainedIcon'
import type { ContainedIconOverlayDarkProps, ContainedIconOverlayDarkType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 정적 요소라 interactive 가 아니라 surface·inner 를 쓴다 (color-token-rule.md §3 「최상위 선택」).
 *
 * 아이콘 negative 레이어(color-token-rule.md §6)는 아직 구현하지 않는다 — 글리프 작업 때 구현.
 * Figma 바인딩: negative = `surface/neutral/default/base`.
 * 참고: 면이 `surface/neutral/inverse/high`(반투명)이므로 §6 은 같은 그룹·맥락의 불투명 면
 * `surface/neutral/inverse/base` 를 가리킨다. 글리프 작업 때 어느 쪽으로 할지 디자이너 확인이 필요하다.
 */

/** 면은 type 과 무관하게 `surface/neutral/inverse/high`. */
const SURFACE = 'bg-surface-neutral-inverse-high'

/** 아이콘 positive(`inner/{type}/default/base` — `currentColor` 로 전달). */
const INNER: Record<ContainedIconOverlayDarkType, string> = {
  brand: 'text-inner-brand-default-base',
  info: 'text-inner-info-default-base',
  success: 'text-inner-success-default-base',
  warning: 'text-inner-warning-default-base',
  error: 'text-inner-error-default-base',
}

export function ContainedIconOverlayDark({ type = 'brand', className, ...rest }: ContainedIconOverlayDarkProps) {
  return <_SkeletonContainedIcon {...rest} className={cx(SURFACE, INNER[type], className)} />
}
