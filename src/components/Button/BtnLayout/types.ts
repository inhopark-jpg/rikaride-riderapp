import type { HTMLAttributes, ReactNode } from 'react'

/** `btn-layout` 의 `stacking-direction` variant. */
export type BtnLayoutStackingDirection = 'vertical' | 'horizontal'

/**
 * `btn-layout` — 버튼 그룹의 배치 규칙(방향·버튼 사이 간격)을 정하는 복합 템플릿.
 * 색이 없고 버튼은 `children` 으로 받는다. 버튼을 컴포넌트 안에 박아 두지 않는다.
 *
 * - `vertical`: 버튼을 위에서 아래로 쌓고 모두 컨테이너 폭을 채운다.
 * - `horizontal`: 버튼을 왼쪽에서 오른쪽으로 놓고 모두 같은 폭으로 나눠 채운다.
 *
 * 사용 지침(Figma): 주요 버튼(Primary)은 세로 배치에서는 맨 위, 가로 배치에서는 오른쪽에 둔다.
 * 폭은 컴포넌트가 정하지 않는다 — 쓰는 쪽이 `className` 으로 정한다.
 */
export interface BtnLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** 버튼을 쌓는 방향. */
  stackingDirection?: BtnLayoutStackingDirection
  /** 배치할 버튼들(`BtnPrimary`·`BtnSecondary` 등). */
  children?: ReactNode
}
