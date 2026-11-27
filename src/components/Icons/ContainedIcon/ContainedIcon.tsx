import { _SkeletonContainedIcon } from '../_SkeletonContainedIcon'
import type { ContainedIconProps, ContainedIconType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 정적 요소라 interactive 가 아니라 surface·inner 를 쓴다 (color-token-rule.md §3 「최상위 선택」).
 *
 * 아이콘 negative 레이어(color-token-rule.md §6)는 아직 구현하지 않는다 — 글리프 작업 때 구현.
 * Figma 바인딩: negative = 면과 같은 `surface/{type}/default/higher`.
 * 참고: 면이 반투명(`higher`)이므로 §6 은 같은 그룹·맥락의 불투명 면 `surface/{type}/default/base` 를 가리킨다.
 * 글리프 작업 때 어느 쪽으로 할지 디자이너 확인이 필요하다.
 */

/** 면(`surface/{type}/default/higher`)과 아이콘 positive(`inner/{type}/default/base` — `currentColor` 로 전달). */
const SKIN: Record<ContainedIconType, string> = {
  brand: 'bg-surface-brand-default-higher text-inner-brand-default-base',
  info: 'bg-surface-info-default-higher text-inner-info-default-base',
  success: 'bg-surface-success-default-higher text-inner-success-default-base',
  warning: 'bg-surface-warning-default-higher text-inner-warning-default-base',
  error: 'bg-surface-error-default-higher text-inner-error-default-base',
}

export function ContainedIcon({ type = 'brand', className, ...rest }: ContainedIconProps) {
  return <_SkeletonContainedIcon {...rest} className={cx(SKIN[type], className)} />
}
