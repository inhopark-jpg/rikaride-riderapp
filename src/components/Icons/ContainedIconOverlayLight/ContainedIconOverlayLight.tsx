import type { CSSProperties } from 'react'
import { _SkeletonContainedIcon } from '../_SkeletonContainedIcon'
import type { ContainedIconOverlayLightProps, ContainedIconOverlayLightType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 정적 요소라 interactive 가 아니라 surface·inner 를 쓴다 (color-token-rule.md §3 「최상위 선택」).
 */

/** 면은 type 과 무관하게 `surface/neutral/default/higher`. */
const SURFACE = 'bg-surface-neutral-default-higher'

/** 아이콘 positive(`inner/{type}/default/base` — `currentColor` 로 전달). */
const INNER: Record<ContainedIconOverlayLightType, string> = {
  brand: 'text-inner-brand-default-base',
  info: 'text-inner-info-default-base',
  success: 'text-inner-success-default-base',
  warning: 'text-inner-warning-default-base',
  error: 'text-inner-error-default-base',
}

/**
 * 아이콘 negative 레이어(color-token-rule.md §6) — 반투명 면과 같은 그룹·맥락의 불투명 면
 * `surface/neutral/default/base` 를 `--glyph-negative` 로 넘긴다 (Glyph 가 이 변수로 negative 를 칠한다).
 */
const NEGATIVE = { '--glyph-negative': 'var(--color-surface-neutral-default-base)' } as CSSProperties

export function ContainedIconOverlayLight({ type = 'brand', className, style, ...rest }: ContainedIconOverlayLightProps) {
  return <_SkeletonContainedIcon {...rest} className={cx(SURFACE, INNER[type], className)} style={{ ...NEGATIVE, ...style }} />
}
