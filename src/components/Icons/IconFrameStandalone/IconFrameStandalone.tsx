import type { IconFrameStandaloneProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 특정 텍스트 스타일에 묶이지 않고, 아이콘을 단독으로 놓을 때 쓰는 아이콘 프레임입니다.
 * - icon: 인스턴스 스왑으로 안쪽 아이콘을 바꿉니다.
 * - 텍스트와 인라인 정렬이 필요 없는 독립 아이콘 배치에 사용합니다.
 * - icon-frame 변수 모드(size-1~size-9)로 프레임 높이와 icon-wrap 크기가 정해집니다. 모드는 배치 문맥에 맞춰 고릅니다.
 * - 텍스트와 함께 쓸 때는 그 텍스트 스타일 전용 icon-frame 을 권장합니다.
 *
 * 2층 구조 (icon-frame-rule.md §3).
 * - 바깥 프레임: 높이 `icon-line-height/standalone`, 가로 HUG, 가운데 정렬
 * - icon-wrap: 높이 `icon-size/standalone`, 너비는 아이콘 비율대로 hug (8×16 같은 좁은 글리프는 직사각형). 슬롯 아이콘은 높이를 채운다
 *
 * `size` 를 주면 이 프레임에 `data-icon-scale` 을 걸어 모드를 지정하고, 안 주면 바깥 모드를 물려받는다.
 *
 * ```tsx
 * <IconFrameStandalone icon={<Glyph name="sprout" />} />
 * ```
 */
export function IconFrameStandalone({ icon, size, className, ...rest }: IconFrameStandaloneProps) {
  return (
    <span
      {...rest}
      data-slot="icon-frame"
      data-icon-scale={size}
      className={cx('inline-flex h-icon-lh-standalone shrink-0 items-center justify-center', className)}
    >
      <span data-slot="icon-wrap" className="flex h-icon-standalone items-center justify-center *:h-full *:w-auto">
        {icon}
      </span>
    </span>
  )
}
