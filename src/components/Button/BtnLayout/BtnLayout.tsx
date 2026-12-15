import type { BtnLayoutProps, BtnLayoutStackingDirection } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 방향별 배치. 버튼 사이 간격은 두 방향 모두 `spacing/global/spacing-10` 이다.
 * 세로는 자식이 가로로 stretch 되어 폭을 채우고, 가로는 자식이 같은 비율(`flex-1`)로 폭을 나눠 채운다.
 */
const DIRECTION: Record<BtnLayoutStackingDirection, string> = {
  vertical: 'flex-col items-stretch',
  horizontal: 'flex-row items-center *:min-w-0 *:flex-1',
}

/**
 * 버튼 그룹의 배치 규칙(주요 버튼 위치, 버튼 간 간격, 정렬 방향)을 정의하는 레이아웃 컴포넌트입니다.
 * - 주요 버튼(Primary)은 상단 또는 우측 상단에 배치합니다.
 * - 버튼 간 간격은 spacing/global/spacing-10 으로 고정이며 조정할 수 없습니다.
 * - stacking-direction 으로 세로(vertical) 또는 가로(horizontal) 정렬을 고릅니다.
 */
export function BtnLayout({ stackingDirection = 'vertical', className, children, ...rest }: BtnLayoutProps) {
  return (
    <div
      {...rest}
      data-stacking-direction={stackingDirection}
      className={cx('flex gap-global-spacing-10', DIRECTION[stackingDirection], className)}
    >
      {children}
    </div>
  )
}
