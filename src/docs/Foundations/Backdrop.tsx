import type { ReactNode } from 'react'

const TILE = 'flex items-center justify-center text-style-body-bold-b3'
const DARK = `${TILE} bg-surface-brand-default-base text-inner-neutral-fixed-pale-base`
const LIGHT = `${TILE} bg-surface-neutral-default-lowest text-inner-neutral-default-base`

/**
 * 그라디언트·블러 예시의 뒤 콘텐츠 — 체크무늬와 글자라 색이 사라지는 모양과 흐림이 드러난다.
 * 위에 얹을 층은 `children` 으로 받아 이 칸 위에 겹친다.
 */
export function Backdrop({ children }: { children?: ReactNode }) {
  return (
    <div className="relative size-global-size-240 overflow-hidden rounded-global-radius-8">
      <div className="grid size-full grid-cols-4">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} className={(i + Math.floor(i / 4)) % 2 ? DARK : LIGHT}>
            Aa
          </span>
        ))}
      </div>
      {children}
    </div>
  )
}
