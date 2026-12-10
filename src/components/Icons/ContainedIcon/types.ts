import type { SkeletonContainedIconProps } from '../_SkeletonContainedIcon'

/** `contained-icon` 의 `type` variant. 면과 아이콘이 같은 색 그룹으로 칠해진다. */
export type ContainedIconType = 'brand' | 'info' | 'success' | 'warning' | 'error'

/**
 * `contained-icon` — 아이콘을 원형 면 안에 담아 상태·카테고리를 색으로 구분한다.
 *
 * 형태는 `.skeleton/contained-icon` 이 정하고, 이 템플릿은 `type` 별 색만 정한다.
 * 면 `surface/{type}/default/higher`, 아이콘 `inner/{type}/default/base`.
 */
export interface ContainedIconProps extends Omit<SkeletonContainedIconProps, 'icon'> {
  /** 색 그룹. */
  type?: ContainedIconType
  /** 넣을 아이콘 — 보통 `<Glyph name="…" />`. 스켈레톤의 `icon` 을 그대로 노출한다 (Figma 중첩 `icon-frame-standalone` 의 `icon`). */
  icon: SkeletonContainedIconProps['icon']
}
