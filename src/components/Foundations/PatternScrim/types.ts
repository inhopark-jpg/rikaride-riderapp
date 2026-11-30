import type { HTMLAttributes } from 'react'

/**
 * `pattern-scrim` — 화면을 덮어 아래 요소의 상호작용을 막는 딤드 레이어.
 *
 * 면 `surface/neutral/fixed-deep/higher` + 배경 블러 `background-blur/uniform/mid`.
 * 모드와 무관하게 늘 진한 면이라(`fixed-deep`) 로딩 점은 `inner/neutral/fixed-pale/base` 로 칠한다. 로딩 점 너비는 `size/size-48`
 * (color-token-rule.md §5 — fixed-deep 면 위에는 fixed-pale 잉크).
 *
 * 부모 영역을 꽉 채운다(`absolute inset-0`). 화면 전체를 덮으려면 화면 최상단 컨테이너 안에 둔다.
 */
export interface PatternScrimProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma `loading` variant. 켜면 가운데에 로딩 점이 나온다. 기본값 false. */
  loading?: boolean
}
