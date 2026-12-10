import type { CSSProperties } from 'react'
import { _SkeletonContainedIcon } from '../_SkeletonContainedIcon'
import type { ContainedIconOverlayDarkProps, ContainedIconOverlayDarkType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 정적 요소라 interactive 가 아니라 surface·inner 를 쓴다 (color-token-rule.md §3 「최상위 선택」).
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

/**
 * 아이콘 negative 레이어(color-token-rule.md §6) — 반투명 면(`surface/neutral/inverse/high`)과 같은 그룹·맥락의 불투명 면
 * `surface/neutral/inverse/base` 를 `--glyph-negative` 로 넘긴다 (Glyph 가 이 변수로 negative 를 칠한다).
 */
const NEGATIVE = { '--glyph-negative': 'var(--color-surface-neutral-inverse-base)' } as CSSProperties

/**
 * `contained-icon-overlay-dark` — 아래 바탕 위에 반대 톤의 반투명 원형 면을 덧칠한 컨테이너 아이콘.
 *
 * 안쪽에 `icon-frame-standalone`(`size-4`)이 들어 있어서 아이콘 크기는 고정이다.
 * `icon` 에는 아이콘만 넘긴다 (`IconFrameStandalone` 으로 감싸지 않는다).
 *
 * ```tsx
 * <ContainedIconOverlayDark icon={<Glyph name="sprout" />} />
 * ```
 */
export function ContainedIconOverlayDark({ type = 'brand', className, style, ...rest }: ContainedIconOverlayDarkProps) {
  return <_SkeletonContainedIcon {...rest} className={cx(SURFACE, INNER[type], className)} style={{ ...NEGATIVE, ...style }} />
}
