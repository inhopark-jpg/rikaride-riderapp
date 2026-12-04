import type { HTMLAttributes } from 'react'

/** `pattern-badge-notification-counter` 의 `position` variant — 배지가 48 틀의 위쪽에 붙는지 아래쪽에 붙는지. */
export type PatternBadgeNotificationCounterPosition = 'top' | 'bottom'

type BaseProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** 위(`top`) 또는 아래(`bottom`). 숫자가 없으면 가운데, 숫자가 있으면 오른쪽에 붙는다. */
  position?: PatternBadgeNotificationCounterPosition
}

/** 숫자 없이 알림이 있다는 것만 점으로 보인다. */
type DotProps = BaseProps & {
  showCounter?: false
  count?: never
}

/** 숫자를 보인다. 100 이상이면 `99+` 로 보인다. */
type CounterProps = BaseProps & {
  showCounter: true
  /** 표시할 개수. 100 이상이면 `99+`. */
  count: number
}

/**
 * `pattern-badge-notification-counter` — 아이콘 버튼(48 틀) 위에 겹쳐 알림 유무나 개수를 보이는 패턴.
 *
 * 안쪽 `badge-pill` 은 brand 로 고정되고 아이콘은 숨겨져 있다 — 패턴이므로 type·아이콘을 노출하지 않는다.
 * 숫자를 보일지(`showCounter`)는 쓰는 쪽이 정한다.
 */
export type PatternBadgeNotificationCounterProps = DotProps | CounterProps
