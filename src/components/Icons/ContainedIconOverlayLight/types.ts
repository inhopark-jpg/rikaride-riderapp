import type { SkeletonContainedIconProps } from '../_SkeletonContainedIcon'

/** `contained-icon-overlay-light` 의 `type` variant. 면은 공통이고 아이콘 색 그룹만 바뀐다. */
export type ContainedIconOverlayLightType = 'brand' | 'info' | 'success' | 'warning' | 'error'

/**
 * `contained-icon-overlay-light` — 지도·사진 같은 바탕 위에 떠 있는, 밝은 반투명 원형 면의 컨테이너 아이콘.
 *
 * 형태는 `.skeleton/contained-icon` 이 정하고, 이 템플릿은 색만 정한다.
 * 면 `surface/neutral/default/higher`, 아이콘 `inner/{type}/default/base`.
 */
export interface ContainedIconOverlayLightProps extends Omit<SkeletonContainedIconProps, 'icon'> {
  /** 아이콘 색 그룹. */
  type?: ContainedIconOverlayLightType
  /** 넣을 아이콘 — 보통 `<Glyph name="…" />`. 스켈레톤의 `icon` 을 그대로 노출한다 (Figma 중첩 `icon-frame-standalone` 의 `icon`). */
  icon: SkeletonContainedIconProps['icon']
}
