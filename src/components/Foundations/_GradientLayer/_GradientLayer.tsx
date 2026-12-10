import type { CSSProperties } from 'react'
import type { GradientLayerDirection, GradientLayerProps, GradientLayerType } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/** `gradient/{type}-{direction}` 색상 스타일 — theme.css 의 `--gradient-*` (유틸이 없어 var() 로 쓴다). */
const GRADIENT: Record<GradientLayerType, Record<GradientLayerDirection, string>> = {
  overlay: {
    down: 'var(--gradient-overlay-down)',
    up: 'var(--gradient-overlay-up)',
    left: 'var(--gradient-overlay-left)',
    right: 'var(--gradient-overlay-right)',
  },
  solid: {
    down: 'var(--gradient-solid-down)',
    up: 'var(--gradient-solid-up)',
    left: 'var(--gradient-solid-left)',
    right: 'var(--gradient-solid-right)',
  },
}

/*
 * progressive blur (effect-token-rule.md §2) — CSS blur() 하나로는 세기가 변하지 않아서, 가장 센 값으로 흐린 층에
 * 마스크를 씌워 사라지는 쪽으로 점점 덜 보이게 한다. 가장 센 값은 Figma 스타일에서 진한 쪽 끝의 토큰이다
 * (`down`: 위 = start, `up`: 아래 = end, `left`: 오른쪽 = end, `right`: 왼쪽 = start).
 * 마스크의 black·transparent 는 색이 아니라 "보임·안 보임" 값이다 (CLAUDE.md 「함께 허용」의 키워드).
 */
const BLUR: Record<GradientLayerDirection, CSSProperties> = {
  down: blurLayer('var(--blur-progressive-mid-down-start)', 'to bottom'),
  up: blurLayer('var(--blur-progressive-mid-up-end)', 'to top'),
  left: blurLayer('var(--blur-progressive-mid-left-end)', 'to left'),
  right: blurLayer('var(--blur-progressive-mid-right-start)', 'to right'),
}

function blurLayer(radius: string, fadeTo: string): CSSProperties {
  const mask = `linear-gradient(${fadeTo}, black, transparent)`
  return {
    backdropFilter: `blur(${radius})`,
    WebkitBackdropFilter: `blur(${radius})`,
    maskImage: mask,
    WebkitMaskImage: mask,
  }
}

/**
 * 콘텐츠 위에 얹어 그라디언트로 자연스럽게 페이드 처리하는 스크림 레이어 컴포넌트입니다.
 * - 이미지 위 텍스트 가독성 확보, 스크롤 영역 엣지 페이드, 섹션 경계 처리 등에 활용
 * - type / direction / background-blur 세 가지 프로퍼티 조합으로 8가지 variant 제공
 * - 배경색 변수와 연결되어 다크/라이트 모드 전환 시 자동 대응
 *
 * Figma 처럼 흐림이 아래(뒤 콘텐츠를 흐림), 그라디언트 색이 위에 놓인다. 두 층은 같은 칸에 겹쳐 쌓아(grid)
 * 위치 지정 없이 이 요소의 크기를 그대로 채운다 — 크기·위치는 쓰는 쪽이 `className` 으로 준다.
 *
 * ```tsx
 * <_GradientLayer direction="down" backgroundBlur className="absolute inset-x-0 top-0 h-size-48" />
 * ```
 */
export function _GradientLayer({
  type = 'overlay',
  direction = 'down',
  backgroundBlur = false,
  className,
  ...rest
}: GradientLayerProps) {
  return (
    <div
      aria-hidden="true"
      {...rest}
      data-slot="gradient-layer"
      className={cx('pointer-events-none grid', className)}
    >
      {backgroundBlur && <div data-slot="blur" className="col-start-1 row-start-1" style={BLUR[direction]} />}
      <div
        data-slot="gradient"
        className="col-start-1 row-start-1"
        style={{ backgroundImage: GRADIENT[type][direction] }}
      />
    </div>
  )
}
