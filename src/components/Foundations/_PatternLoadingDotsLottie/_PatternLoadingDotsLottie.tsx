import { useEffect, useRef } from 'react'
// 표현식을 쓰지 않는 SVG 전용 빌드 — eval 없이 가볍다.
import lottie from 'lottie-web/build/player/lottie_light'
import loadingDots from '@/assets/lottie/loading-dots.json'
import type { PatternLoadingDotsLottieProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/** 폭은 Lottie 원본(w × h)의 비율을 따른다. 높이만 토큰으로 정한다. */
const ASPECT_RATIO = `${loadingDots.w} / ${loadingDots.h}`

export function _PatternLoadingDotsLottie({ className, style, ...rest }: PatternLoadingDotsLottieProps) {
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
      className={cx('block h-size-16 **:fill-current', className)}
      style={{ aspectRatio: ASPECT_RATIO, ...style }}
    />
  )
}
