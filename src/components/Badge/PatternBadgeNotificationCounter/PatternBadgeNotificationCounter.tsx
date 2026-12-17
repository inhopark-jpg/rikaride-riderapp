import { BadgePill } from '../BadgePill'
import type { PatternBadgeNotificationCounterPosition, PatternBadgeNotificationCounterProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/** 이 값 이상이면 `99+` 로 줄인다 (Figma annotation: 1~99 표시, 100부터 99+). */
const OVERFLOW = 100

/** 개수를 표시 문자열로 바꾼다. */
export function formatNotificationCount(count: number): string {
  return count >= OVERFLOW ? `${OVERFLOW - 1}+` : String(count)
}

/*
 * badge-wrap 위치. Figma 에서 badge-wrap 의 constraints 가 scale 이라 48 틀에 비례한다.
 * 48 기준 10 · 22 · 26 → 틀의 19/24(=38/48) · 11/24(=22/48) · 13/24(=26/48) 지점에 변이 놓인다.
 * - 숫자 없음: 가로 전체, 위(아래) 10 높이 띠에 점을 가운데 정렬
 * - 숫자 있음: 오른쪽 26 × 위(아래) 22 영역에 배지를 가운데 정렬
 * 띠 안에서는 틀 가장자리 반대쪽(위 → 아래 끝, 아래 → 위 끝)에 붙는다.
 */
const WRAP: Record<PatternBadgeNotificationCounterPosition, { dot: string; counter: string }> = {
  top: {
    dot: 'inset-x-0 top-0 bottom-19/24 items-end',
    counter: 'top-0 right-0 bottom-13/24 left-11/24 items-end',
  },
  bottom: {
    dot: 'inset-x-0 top-19/24 bottom-0 items-start',
    counter: 'top-13/24 right-0 bottom-0 left-11/24 items-start',
  },
}

/**
 * 알림·메시지가 있는지, 또는 몇 개인지를 알리기 위해 아이콘 위에 표시하는 그래픽 요소입니다.
 * - 예: 알림이 있으면 종 모양 아이콘 위에 표시합니다.
 * - show-counter=false: 숫자 없이 유무만 표시합니다. 배지는 position=top 이면 상단 중앙, bottom 이면 하단 중앙에 놓입니다.
 * - show-counter=true: 유무와 함께 개수를 표시합니다. 배지는 position=top 이면 상단 우측, bottom 이면 하단 우측에 놓입니다.
 *
 * 아이콘 버튼과 같은 자리에 겹쳐 놓는다. 아래 버튼의 클릭을 가리지 않도록 포인터 이벤트를 받지 않는다.
 * 루트는 위치를 갖지 않으므로 쓰는 쪽이 `absolute inset-0` 를 붙여 버튼 위에 얹는다.
 * 버튼 루트도 `relative` 라 둘 다 positioned 이므로, DOM 순서상 버튼 **뒤**에 두어야 버튼 위에 그려진다.
 *
 * ```tsx
 * <span className="relative inline-flex">
 *   <BtnOutline … />
 *   <PatternBadgeNotificationCounter className="absolute inset-0" showCounter count={12} />
 * </span>
 * ```
 */
export function PatternBadgeNotificationCounter({
  position = 'top',
  showCounter,
  count,
  className,
  ...rest
}: PatternBadgeNotificationCounterProps) {
  return (
    <span {...rest} className={cx('pointer-events-none inline-flex h-global-size-48 w-global-size-48', className)}>
      {/*
        위치 기준(`relative`)은 루트가 아니라 이 층이 맡는다. 루트에 `relative` 가 있으면 쓰는 쪽이 붙인 `absolute` 가 진다
        (Tailwind 는 같은 요소에 둘이 있을 때 `relative` 를 뒤에 내보낸다) — 그러면 배지 틀이 버튼 옆으로 밀린다.
      */}
      <span className="relative size-full">
        <span
          data-slot="badge-wrap"
          className={cx('absolute flex justify-center', showCounter ? WRAP[position].counter : WRAP[position].dot)}
        >
          {showCounter ? (
            <BadgePill size="sm" type="brand" showLeadingIcon={false} mainText={formatNotificationCount(count)} />
          ) : (
            <BadgePill size="xs" type="brand" />
          )}
        </span>
      </span>
    </span>
  )
}
