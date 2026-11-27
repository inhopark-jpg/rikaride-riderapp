import { IconFrameStandalone } from '@/components/Icons/IconFrameStandalone'
import type { SkeletonContainedIconProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * `.skeleton/contained-icon` — 원형 면 + 사방 `spacing-8` padding + `icon-frame-standalone`(`size-4`).
 * 색은 갖지 않는다. 템플릿이 `className` 으로 면색(`bg-*`)과 아이콘색(`text-*`)을 넣는다.
 */
export function _SkeletonContainedIcon({ icon, className, ...rest }: SkeletonContainedIconProps) {
  return (
    <span
      {...rest}
      className={cx('inline-flex shrink-0 items-center justify-center rounded-global-radius-full p-global-spacing-8', className)}
    >
      <IconFrameStandalone icon={icon} size="size-4" />
    </span>
  )
}
