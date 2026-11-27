import type { IconFrameMagazineProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * `icon-frame-magazine` — 2층 구조 (icon-frame-rule.md §3).
 * - 바깥 프레임: 높이 `icon-line-height/magazine`(= 짝 magazine 텍스트의 line-height), 가로 HUG, 가운데 정렬
 * - icon-wrap: 너비·높이 `icon-size/magazine`. 슬롯 아이콘은 이 크기를 채운다
 *
 * `size` 를 주면 이 프레임에 `data-icon-scale` 을 걸어 모드를 지정하고, 안 주면 바깥 모드를 물려받는다.
 */
export function IconFrameMagazine({ icon, size, className, ...rest }: IconFrameMagazineProps) {
  return (
    <span
      {...rest}
      data-slot="icon-frame"
      data-icon-scale={size}
      className={cx('inline-flex h-icon-lh-magazine shrink-0 items-center justify-center', className)}
    >
      <span data-slot="icon-wrap" className="flex size-icon-magazine items-center justify-center *:size-full">
        {icon}
      </span>
    </span>
  )
}
