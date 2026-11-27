import type { HTMLAttributes } from 'react'

/**
 * `.pattern-loading-dots-lottie` — 앱의 기본 로딩 애니메이션(점 세 개).
 *
 * 빌딩블록 패턴이라 화면에 직접 놓지 않고 스켈레톤(`_SkeletonBtn`) 같은 부모 안에서 쓴다.
 * Figma 에는 `color=black|gray|white` variant 가 있지만 코드는 색 prop 을 갖지 않는다 —
 * 점 색은 항상 부모 글자색(`currentColor`)을 따르므로 부모에 글자색 토큰을 주면 된다.
 *
 * 크기는 높이가 `size/size-16`, 폭은 Lottie 원본의 가로세로 비율에서 나온다.
 * 위치(가운데 정렬 등)는 `className` 으로 부모가 정한다.
 */
export type PatternLoadingDotsLottieProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'>
