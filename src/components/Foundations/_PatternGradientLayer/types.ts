import type { HTMLAttributes } from 'react'

/** Figma `type` — `overlay` 는 반투명 → 투명(아래가 비침), `solid` 는 불투명 → 투명. */
export type PatternGradientLayerType = 'overlay' | 'solid'

/** Figma `direction` — 그라디언트가 **사라지는 쪽** (effect-token-rule.md §5). `down` 은 위가 진하고 아래로 사라진다. */
export type PatternGradientLayerDirection = 'down' | 'up' | 'left' | 'right'

/**
 * `.pattern-gradient-layer` — 콘텐츠 가장자리를 서피스 색으로 녹여 없애는 그라디언트 막 (빌딩블록 패턴).
 *
 * - 색: `gradient/{type}-{direction}` 색상 스타일 (스톱 색은 `styles/gradient/*` — 모드를 따라간다)
 * - 흐림(`backgroundBlur`): `background-blur/progressive/mid-{direction}` — 진한 쪽이 가장 흐리고 사라지는 쪽으로 선명해진다
 *
 * 크기는 쓰는 쪽이 `className` 으로 정한다 (예: 상단바 높이). 장식이라 클릭·터치는 통과시키고 보조기기에서는 숨긴다.
 */
export interface PatternGradientLayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 기본값은 Figma 와 같은 `overlay`. */
  type?: PatternGradientLayerType
  /** 기본값은 Figma 와 같은 `down`. */
  direction?: PatternGradientLayerDirection
  /** Figma `background-blur`. 기본값 false. */
  backgroundBlur?: boolean
}
