import type { SVGProps } from 'react'
import type { SocialPlatform } from '@/assets/icons/manifest'

export type { SocialPlatform }

/**
 * `social-media-icons` — 소셜 플랫폼 로고 27종 × `flat`.
 *
 * - `flat=false`: 브랜드 원래 색. 색은 SVG 파일 안에 고정되어 있다 (여러 색 아이콘, CLAUDE.md 예외)
 * - `flat=true`: 한 색. Figma 는 모든 면이 `inner/neutral/inverse/base` 에 묶여 있어서, 코드는 `currentColor` 로 칠하고
 *   기본 글자색을 `text-inner-neutral-inverse-base` 로 둔다 (className 의 text-* 로 바꿀 수 있다)
 */
export interface SocialMediaIconsProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'> {
  /** Figma `platform` 속성 값 그대로. 기본값은 Figma 와 같은 `Facebook`. */
  platform?: SocialPlatform
  /** Figma `flat` 속성. 기본값 false. */
  flat?: boolean
}
