import type { CSSProperties } from 'react'
import { IconFrameBody } from '@/components/Icons/IconFrameBody'
import type { SkeletonBadgeGhostProps, SkeletonBadgeGhostSize } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 사이즈별 형태 — 높이·min-width, 아이콘 뒤 여백, 텍스트 아래 여백, 텍스트 스텝, 아이콘 모드.
 * 면이 없으므로 좌우 여백이 없고, 아이콘과 텍스트 사이 간격은 아이콘 쪽 오른쪽 여백이 만든다.
 * 아이콘 모드는 짝지어진 텍스트 스텝 번호와 같다 (icon-frame-rule.md §5): b6 → size-6.
 */
const SIZE: Record<
  SkeletonBadgeGhostSize,
  { root: string; icon: string; text: string; textStyle: string; iconScale: 'size-3' | 'size-4' | 'size-5' | 'size-6' }
> = {
  sm: {
    root: 'h-global-size-14 min-w-global-size-14',
    icon: 'pr-global-spacing-2',
    text: 'pb-global-spacing-1',
    textStyle: 'text-style-body-medium-b6',
    iconScale: 'size-6',
  },
  md: {
    root: 'h-global-size-20 min-w-global-size-20',
    icon: 'pr-global-spacing-3',
    text: '',
    textStyle: 'text-style-body-medium-b5',
    iconScale: 'size-5',
  },
  lg: {
    root: 'h-global-size-24 min-w-global-size-20',
    icon: 'pr-global-spacing-4',
    text: '',
    textStyle: 'text-style-body-medium-b4',
    iconScale: 'size-4',
  },
  xl: {
    root: 'h-global-size-28 min-w-global-size-20',
    icon: 'pr-global-spacing-4',
    text: '',
    textStyle: 'text-style-body-medium-b3',
    iconScale: 'size-3',
  },
}

/** Figma 텍스트 노드에 켜져 있는 OpenType 기능 (Text Style 5속성에는 포함되지 않는다). */
const TEXT_FEATURES: CSSProperties = { fontFeatureSettings: '"case" 1, "lnum" 1, "tnum" 1' }

/**
 * badge-ghost 의 베이스가 되는 스켈레톤이며, 배지의 크기·레이아웃과 표시할 수 있는 내부 요소를 정의합니다.
 * - 이 컴포넌트의 색을 바꿔 badge-ghost 의 여러 색 형태를 만듭니다.
 *
 * [앞 아이콘] [텍스트] 를 가운데 정렬. 아이콘 프레임은 루트의 `data-icon-scale` 을 물려받는다.
 */
export function _SkeletonBadgeGhost({
  size = 'sm',
  mainText,
  leadingIcon,
  showLeadingIcon = true,
  className,
  ...rest
}: SkeletonBadgeGhostProps) {
  const s = SIZE[size]
  return (
    <span
      {...rest}
      data-icon-scale={s.iconScale}
      className={cx('inline-flex shrink-0 items-center justify-center overflow-clip', s.root, className)}
    >
      {showLeadingIcon && leadingIcon != null && (
        <span data-slot="leading-icon-wrap" className={cx('flex shrink-0 items-center justify-center', s.icon)}>
          <IconFrameBody icon={leadingIcon} />
        </span>
      )}
      {mainText != null && (
        <span data-slot="text-wrap" className={cx('flex h-full min-w-0 items-center justify-center', s.text)}>
          <span data-slot="main-text" className={cx('truncate text-center', s.textStyle)} style={TEXT_FEATURES}>
            {mainText}
          </span>
        </span>
      )}
    </span>
  )
}
