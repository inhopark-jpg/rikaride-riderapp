import type { CSSProperties } from 'react'
import { IconFrameBody } from '@/components/Icons/IconFrameBody'
import type { SkeletonCheckboxProps, SkeletonCheckboxSize } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 사이즈별 형태 — 레이블 텍스트 스텝과 아이콘 모드.
 * 아이콘 모드는 짝지어진 텍스트 스텝 번호와 같다 (icon-frame-rule.md §5): b2 → size-2, b3 → size-3, b4 → size-4.
 */
const SIZE: Record<SkeletonCheckboxSize, { text: string; iconScale: 'size-2' | 'size-3' | 'size-4' }> = {
  lg: { text: 'text-style-body-regular-b2', iconScale: 'size-2' },
  md: { text: 'text-style-body-regular-b3', iconScale: 'size-3' },
  sm: { text: 'text-style-body-regular-b4', iconScale: 'size-4' },
}

/** Figma 텍스트 노드에 켜져 있는 OpenType 기능 (Text Style 5속성에는 포함되지 않는다). */
const TEXT_FEATURES: CSSProperties = { fontFeatureSettings: '"case" 1, "lnum" 1, "tnum" 1' }

/**
 * checkbox 의 형태(크기·간격·아이콘 프레임·텍스트 스타일)를 정의하는 스켈레톤입니다.
 * - size: lg(body b2, icon size-2) / md(body b3, icon size-3) / sm(body b4, icon size-4)
 *
 * [아이콘] [레이블] 을 가운데 정렬로 나란히 놓는다.
 * 아이콘 프레임은 size 를 주지 않아 루트의 `data-icon-scale`(레이블 텍스트 스텝과 같은 모드)을 물려받는다.
 * 실제 `<input type="checkbox">` 는 시각적으로만 숨긴다 — 폼 제출·키보드·보조기기는 브라우저 기본 동작을 쓴다.
 */
export function _SkeletonCheckbox({
  size = 'lg',
  label,
  icon,
  className,
  style,
  'data-state': dataState,
  ...inputProps
}: SkeletonCheckboxProps) {
  const s = SIZE[size]
  return (
    <label
      data-icon-scale={s.iconScale}
      data-state={dataState}
      className={cx('inline-flex items-center gap-global-spacing-8', className)}
      style={style}
    >
      <input {...inputProps} type="checkbox" className="sr-only" />
      {icon != null && <IconFrameBody icon={icon} />}
      {label != null && (
        <span data-slot="label" className={cx('whitespace-nowrap', s.text)} style={TEXT_FEATURES}>
          {label}
        </span>
      )}
    </label>
  )
}
