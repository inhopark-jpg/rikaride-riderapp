import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `.skeleton/badge-pill` 의 `size` variant. 높이·min-width·여백·텍스트 스텝을 정한다.
 * `xs` 는 내용 없이 점 하나만 보인다.
 */
export type SkeletonBadgePillSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/**
 * `.skeleton/badge-pill` — pill 배지의 형태(크기·레이아웃·표시 요소)만 정의한다.
 *
 * 스켈레톤은 색상을 소유하지 않는다 (component-structure-rule.md §1).
 * 면색·글자색은 이 컴포넌트를 쓰는 템플릿이 `className` 으로 주입한다. 아이콘은 글자색(`currentColor`)을 따른다.
 */
export interface SkeletonBadgePillProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 배지 크기. xs 4(점) · sm 14 · md 20 · lg 24 · xl 28. */
  size?: SkeletonBadgePillSize
  /** 메인 텍스트. `xs` 에서는 보이지 않는다. */
  mainText?: ReactNode
  /** 앞쪽 아이콘 — 보통 `<Glyph name="…" />`. `icon-frame-body` 의 icon-wrap 높이에 맞춰 채워진다. */
  leadingIcon?: ReactNode
  /** 앞쪽 아이콘을 보일지. */
  showLeadingIcon?: boolean
}
