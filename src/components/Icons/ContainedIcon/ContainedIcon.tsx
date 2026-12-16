import type { CSSProperties } from 'react'
import { _SkeletonContainedIcon } from '../_SkeletonContainedIcon'
import type { ContainedIconProps, ContainedIconType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 정적 요소라 interactive 가 아니라 surface·inner 를 쓴다 (color-token-rule.md §3 「최상위 선택」).
 */

/** 면(`surface/{type}/default/higher`)과 아이콘 positive(`inner/{type}/default/base` — `currentColor` 로 전달). */
const SKIN: Record<ContainedIconType, string> = {
  brand: 'bg-surface-brand-default-higher text-inner-brand-default-base',
  info: 'bg-surface-info-default-higher text-inner-info-default-base',
  success: 'bg-surface-success-default-higher text-inner-success-default-base',
  warning: 'bg-surface-warning-default-higher text-inner-warning-default-base',
  error: 'bg-surface-error-default-higher text-inner-error-default-base',
}

/**
 * 아이콘 negative 레이어(color-token-rule.md §6) — 면이 반투명(`higher`)이라 같은 그룹·맥락의 불투명 면
 * `surface/{type}/default/base` 를 `--glyph-negative` 로 넘긴다 (Glyph 가 이 변수로 negative 를 칠한다).
 */
const NEGATIVE: Record<ContainedIconType, string> = {
  brand: 'var(--color-surface-brand-default-base)',
  info: 'var(--color-surface-info-default-base)',
  success: 'var(--color-surface-success-default-base)',
  warning: 'var(--color-surface-warning-default-base)',
  error: 'var(--color-surface-error-default-base)',
}

/**
 * 아이콘을 원형 배경 안에 담아 표시하는 프레임입니다.
 * - 상태나 카테고리를 색으로 구분할 때 사용합니다.
 * - type=brand·info·success·warning·error: 각각 브랜드·정보·성공·경고·오류 색과 반투명 배경입니다.
 *
 * 안쪽에 `icon-frame-standalone`(`size-4`)이 들어 있어서 아이콘 크기는 고정이다.
 * `icon` 에는 아이콘만 넘긴다 (`IconFrameStandalone` 으로 감싸지 않는다).
 *
 * ```tsx
 * <ContainedIcon type="brand" icon={<Glyph name="sprout" />} />
 * ```
 */
export function ContainedIcon({ type = 'brand', className, style, ...rest }: ContainedIconProps) {
  return (
    <_SkeletonContainedIcon
      {...rest}
      className={cx(SKIN[type], className)}
      style={{ '--glyph-negative': NEGATIVE[type], ...style } as CSSProperties}
    />
  )
}
