import type { CSSProperties } from 'react'

/**
 * 투명을 나타내는 체크무늬 바닥 — 한 타일(2×2 칸)이 `global-spacing-16`, 칸 하나가 그 절반이다. 모드를 따라 바뀐다.
 * 대비 칸은 기준면 위에 반대 톤 반투명 면을 덮어 만든다 — 불투명 면 단계로는 `lowest` 와 반대 톤 `base` 사이의 중간 톤이 없다.
 */
const CHECKER: CSSProperties = {
  backgroundColor: 'var(--color-surface-neutral-default-base)',
  backgroundImage:
    'conic-gradient(var(--color-surface-neutral-inverse-highest) 25%, transparent 0 50%, var(--color-surface-neutral-inverse-highest) 0 75%, transparent 0)',
  backgroundSize: 'var(--spacing-global-spacing-16) var(--spacing-global-spacing-16)',
}

/** 체크무늬 위에 얹는 색 조각 — 상하좌우에 체크무늬가 한 칸씩 남는다. */
const CHIP = 'absolute inset-global-spacing-8 rounded-global-radius-4'

/**
 * 색 칸 — 체크무늬 위에 색 조각을 얹는다. 조각 둘레에 체크무늬를 남겨서 위에 얹은 층으로 보이게 하고,
 * 불투명한 색은 조각 밑 체크무늬를 가리고, 반투명한 색은 비친다.
 * `opacity` 를 주면(불투명도 토큰) 브랜드 면에 그 불투명도를 걸어 보인다.
 */
export function Swatch({ color, opacity }: { color?: string; opacity?: string }) {
  return (
    <span
      className="relative block h-global-size-48 w-global-size-80 overflow-hidden rounded-global-radius-8 border border-solid border-stroke-neutral-default-low"
      style={CHECKER}
    >
      {opacity ? (
        <span className={`${CHIP} bg-surface-brand-fixed-deep-base`} style={{ opacity }} />
      ) : (
        <span className={CHIP} style={{ backgroundColor: color }} />
      )}
    </span>
  )
}
