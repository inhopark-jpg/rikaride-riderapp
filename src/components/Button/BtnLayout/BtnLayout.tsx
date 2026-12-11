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
 * 버튼 레이아웃을 정의하는 컴포넌트입니다. 주요 버튼(Primary Button)의 위치, 버튼 간 간격, 정렬 방식 등 버튼 그룹의 배치 규칙을 설정합니다.
 * - 주요 버튼 위치: 상단 또는 우측 상단에 배치
 * - 버튼 간 간격: 고정 (spacing/global/spacing-10), 조정 불가
 * - 버튼 정렬: 수직(세로) 또는 수평(가로) 정렬 지원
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
