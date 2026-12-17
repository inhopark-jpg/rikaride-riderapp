import type { CSSProperties, MouseEvent } from 'react'
import { _LoadingDotsLottie } from '@/components/Foundation/_LoadingDotsLottie'
import { IconFrameBody } from '@/components/Icons/IconFrameBody'
import type { SkeletonBtnElementLayout, SkeletonBtnProps, SkeletonBtnSize } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 사이즈별 형태 — 높이, min-width(높이와 같다), 좌우 padding, 메인 텍스트 스텝, 아이콘 모드.
 * 아이콘 모드는 짝지어진 텍스트 스텝 번호와 같다 (icon-frame-rule.md §5): b2 → size-2, b3 → size-3.
 */
const SIZE: Record<SkeletonBtnSize, { root: string; mainText: string; iconScale: 'size-2' | 'size-3' }> = {
  xs: { root: 'h-global-size-36 min-w-global-size-36 px-global-spacing-8', mainText: 'text-style-body-medium-b3', iconScale: 'size-3' },
  sm: { root: 'h-global-size-40 min-w-global-size-40 px-global-spacing-10', mainText: 'text-style-body-medium-b3', iconScale: 'size-3' },
  md: { root: 'h-global-size-48 min-w-global-size-48 px-global-spacing-12', mainText: 'text-style-body-medium-b2', iconScale: 'size-2' },
  lg: { root: 'h-global-size-56 min-w-global-size-56 px-global-spacing-16', mainText: 'text-style-body-medium-b2', iconScale: 'size-2' },
}

/** 메인·보조 텍스트 묶음의 gap 과 좌우 padding. 레이아웃·사이즈마다 Figma 값이 다르다. */
const TEXT_GROUP: Record<SkeletonBtnElementLayout, Record<SkeletonBtnSize, string>> = {
  centered: {
    xs: 'gap-global-spacing-4 px-global-spacing-4',
    sm: 'gap-global-spacing-6 px-global-spacing-8',
    md: 'gap-global-spacing-8 px-global-spacing-8',
    lg: 'gap-global-spacing-6 px-global-spacing-8',
  },
  'spread-out': {
    xs: 'gap-global-spacing-4',
    sm: 'gap-global-spacing-6',
    md: 'gap-global-spacing-8',
    lg: 'gap-global-spacing-8',
  },
}

/** Figma 텍스트 노드에 켜져 있는 OpenType 기능 (Text Style 5속성에는 포함되지 않는다). */
const TEXT_FEATURES: CSSProperties = { fontFeatureSettings: '"case" 1, "lnum" 1, "tnum" 1' }

/**
 * 모든 버튼의 베이스가 되는 스켈레톤이며, 버튼의 크기·레이아웃과 표시할 수 있는 내부 요소를 정의합니다.
 * - 이 컴포넌트의 색을 바꿔 btn-primary·btn-secondary·btn-outline·btn-ghost 같은 버튼 스타일을 만듭니다.
 * - loading=true: 버튼을 누른 뒤 지연이 있으면 버튼에 로딩 애니메이션을 표시합니다. 이때 화면 전체 로딩(scrim 의 loading=true)을 겹쳐 표시하지 않습니다.
 */
export function _SkeletonBtn({
  size = 'lg',
  elementLayout = 'centered',
  loading = false,
  mainText,
  subText,
  leadingIcon,
  trailingIcon,
  showLeadingIcon = true,
  showMainText = true,
  showSubText = true,
  showTrailingIcon = true,
  subTextClassName,
  className,
  type = 'button',
  onClick,
  ...rest
}: SkeletonBtnProps) {
  const centered = elementLayout === 'centered'
  // 로딩 중에는 클릭(Enter·Space 포함)이 onClick 으로 가지 않고 form submit 도 일어나지 않는다.
  // 네이티브 disabled 는 쓰지 않는다 — Figma loading variant 는 활성 색으로 보인다.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }
  // 아이콘 프레임은 size 를 주지 않아 루트의 data-icon-scale(메인 텍스트 스텝과 같은 모드)을 물려받는다.
  const leading = showLeadingIcon && leadingIcon != null ? <IconFrameBody icon={leadingIcon} /> : null
  const trailing = showTrailingIcon && trailingIcon != null ? <IconFrameBody icon={trailingIcon} /> : null
  const text =
    showMainText && mainText != null ? (
      <span
        data-slot="text-group"
        className={cx('flex min-w-0 items-center justify-center', TEXT_GROUP[elementLayout][size])}
      >
        <span
          data-slot="main-text"
          className={cx('truncate text-center', SIZE[size].mainText)}
          style={TEXT_FEATURES}
        >
          {mainText}
        </span>
        {showSubText && subText != null && (
          <span
            data-slot="sub-text"
            className={cx('shrink-0 text-center whitespace-nowrap text-style-body-medium-b5', subTextClassName)}
            style={TEXT_FEATURES}
          >
            {subText}
          </span>
        )}
      </span>
    ) : null

  return (
    <button
      {...rest}
      type={type}
      onClick={handleClick}
      aria-busy={loading || undefined}
      data-icon-scale={SIZE[size].iconScale}
      className={cx('relative inline-flex items-center overflow-clip rounded-global-radius-full', SIZE[size].root, className)}
    >
      {/* 로딩 중에도 내용은 자리를 유지해야 버튼 폭이 변하지 않는다 */}
      <span className={cx('flex min-w-0 grow items-center', centered && 'justify-center', loading && 'opacity-0')}>
        {centered ? (
          <>
            {leading}
            {text}
            {trailing}
          </>
        ) : (
          <>
            <span data-slot="column" className="flex min-w-0 flex-1 items-center">
              {leading}
            </span>
            {text}
            <span data-slot="column" className="flex min-w-0 flex-1 items-center justify-end">
              {trailing}
            </span>
          </>
        )}
      </span>
      {loading && (
        <_LoadingDotsLottie className="absolute top-1/2 left-1/2 h-global-size-16 -translate-x-1/2 -translate-y-1/2" />
      )}
    </button>
  )
}
