import type { HTMLAttributes, ReactNode } from 'react'

/**
 * `.skeleton/badge-ghost` 의 `size` variant. 높이·min-width·여백·텍스트 스텝을 정한다.
 * pill 과 달리 `xs`(점)가 없다 — 그래서 스켈레톤이 따로 있다 (design-to-dev-rule.md §5.1).
 */
export type SkeletonBadgeGhostSize = 'sm' | 'md' | 'lg' | 'xl'

/**
 * `.skeleton/badge-ghost` — 면 없는 배지의 형태(크기·레이아웃·표시 요소)만 정의한다.
 *
 * 스켈레톤은 색상을 소유하지 않는다 (component-structure-rule.md §1).
 * 글자색은 이 컴포넌트를 쓰는 템플릿이 `className` 으로 주입한다. 아이콘은 글자색(`currentColor`)을 따른다.
 */
export interface SkeletonBadgeGhostProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 배지 크기. sm 14 · md 20 · lg 24 · xl 28. */
  size?: SkeletonBadgeGhostSize
  /** 메인 텍스트. */
  mainText?: ReactNode
  /** 앞쪽 아이콘 — 보통 `<Glyph name="…" />`. `icon-frame-body` 의 icon-wrap 높이에 맞춰 채워진다. */
  leadingIcon?: ReactNode
  /** 앞쪽 아이콘을 보일지. */
  showLeadingIcon?: boolean
}
