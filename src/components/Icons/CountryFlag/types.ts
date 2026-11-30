import type { SVGProps } from 'react'
import type { CountryCode } from '@/assets/icons/manifest'

export type { CountryCode }

/**
 * `country-flag` — 국기 255종. 그림 색은 SVG 파일 안에 고정되어 있다 (여러 색 아이콘, CLAUDE.md 예외).
 *
 * 파일에서 토큰에 묶인 두 레이어만 코드가 모드를 따라가게 칠한다 (Figma depth-1 프레임):
 * - 면 `inner/neutral/default/base` (국기 그림 아래에 깔려 거의 보이지 않는다)
 * - 바깥 선 `stroke/neutral/default/lowest` (페인트 투명도 0.1 은 파일 값 그대로)
 *
 * 크기는 Figma 컴포넌트 크기(가로 16, 세로 국기마다 다름)이고, icon-wrap 안에서는 높이를 채운다.
 *
 * 국기 파일은 그 국기를 처음 그릴 때 내려받는다. 받는 동안은 같은 크기의 빈 svg 가 자리를 잡는다.
 */
export interface CountryFlagProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'> {
  /** Figma `country-code` 속성 (ISO 3166-1 alpha-2, 일부 `GE-AB` 같은 지역 코드). 기본값은 Figma 와 같은 `KR`. */
  countryCode?: CountryCode
}
