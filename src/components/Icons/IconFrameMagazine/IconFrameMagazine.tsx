import type { IconFrameMagazineProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 텍스트와 함께 사용하는 아이콘 프레임. Magazine 텍스트 스타일과 인라인으로 배치할 때 사용하며, 높이가 Magazine의 line-height에 맞춰져 있다.
 * 배리언트
 * - icon: 인스턴스 스왑 — 내부 아이콘 교체
 * 사용 가이드라인
 * - Magazine 텍스트 옆에 아이콘을 배치할 때 사용
 * - icon-frame 변수 모드(size-1~size-3)로 프레임 높이와 icon-wrap 크기가 정해짐. 모드는 짝지어진 텍스트의 스텝 번호와 같게 지정 (예: m3 → size-3)
 * - 다른 텍스트 스타일과 함께 쓸 경우, 해당 스타일 전용 icon-frame 사용 권장
 *
 * 2층 구조 (icon-frame-rule.md §3).
 * - 바깥 프레임: 높이 `icon-line-height/magazine`(= 짝 magazine 텍스트의 line-height), 가로 HUG, 가운데 정렬
 * - icon-wrap: 높이 `icon-size/magazine`, 너비는 아이콘 비율대로 hug (8×16 같은 좁은 글리프는 직사각형). 슬롯 아이콘은 높이를 채운다
 *
 * `size` 를 주면 이 프레임에 `data-icon-scale` 을 걸어 모드를 지정하고, 안 주면 바깥 모드를 물려받는다.
 *
 * ```tsx
 * <IconFrameMagazine icon={<Glyph name="sprout" />} />
 * ```
 */
export function IconFrameMagazine({ icon, size, className, ...rest }: IconFrameMagazineProps) {
  return (
    <span
      {...rest}
      data-slot="icon-frame"
      data-icon-scale={size}
      className={cx('inline-flex h-icon-lh-magazine shrink-0 items-center justify-center', className)}
    >
      <span data-slot="icon-wrap" className="flex h-icon-magazine items-center justify-center *:h-full *:w-auto">
        {icon}
      </span>
    </span>
  )
}
