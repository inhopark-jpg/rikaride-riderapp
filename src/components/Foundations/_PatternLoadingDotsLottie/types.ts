import type { HTMLAttributes } from 'react'

/**
 * `.pattern-loading-dots-lottie` — 앱의 기본 로딩 애니메이션(점 세 개).
 *
 * 빌딩블록 패턴이라 화면에 직접 놓지 않고 스켈레톤(`_SkeletonBtn`) 같은 부모 안에서 쓴다.
 * Figma 에는 `color=black|gray|white` variant 가 있지만 코드는 색 prop 을 갖지 않는다 —
 * 점 색은 항상 부모 글자색(`currentColor`)을 따르므로 부모에 글자색 토큰을 주면 된다.
 *
 * 가로세로 비율은 Lottie 원본으로 고정이고, 크기는 쓰는 쪽이 `className` 으로 너비나 높이 토큰 하나를 준다
 * (Figma 인스턴스와 같다 — 버튼은 높이 `size/size-16`, `pattern-scrim` 은 너비 `size/size-48`). 위치도 `className` 으로 부모가 정한다.
 */
export type PatternLoadingDotsLottieProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'>
