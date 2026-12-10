import { useEffect, useRef } from 'react'
// 표현식을 쓰지 않는 SVG 전용 빌드 — eval 없이 가볍다.
import lottie from 'lottie-web/build/player/lottie_light'
import loadingDots from '@/assets/lottie/loading-dots.json'
import type { LoadingDotsLottieProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/** 가로세로 비율은 Lottie 원본(w × h) 그대로 고정이다. 크기는 쓰는 쪽이 너비나 높이 토큰 하나로 정한다 (Figma 인스턴스와 같다). */
const ASPECT_RATIO = `${loadingDots.w} / ${loadingDots.h}`

/**
 * 앱 내에서 사용되는 기본 로딩 애니메이션입니다.
 * 애니메이션 lottie 파일 원본은 다음 폴더에서 받을 수 있습니다: 구글 드라이브
 */
export function _LoadingDotsLottie({ className, style, ...rest }: LoadingDotsLottieProps) {
  const containerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animation = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      // 모션 줄이기를 켠 사용자에게는 움직이지 않는 점 세 개만 보인다.
      autoplay: !reducedMotion,
      animationData: loadingDots,
    })
    // StrictMode 가 마운트를 두 번 해도 점이 겹치지 않도록 정리 때 SVG 를 걷어낸다.
    return () => animation.destroy()
  }, [])

  return (
    <span
      aria-hidden="true"
      data-slot="loading-dots"
      {...rest}
      ref={containerRef}
      // Lottie 가 path 에 박아 둔 fill 속성보다 CSS 가 우선한다 — 점 색은 부모 글자색을 따른다.
      className={cx('block **:fill-current', className)}
      style={{ aspectRatio: ASPECT_RATIO, ...style }}
    />
  )
}
