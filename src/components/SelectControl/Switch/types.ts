import type { ButtonHTMLAttributes } from 'react'

/**
 * `switch` — on/off 를 즉시 전환하는 스위치. 콘텐츠 자리가 없는 템플릿이다 (component-structure-rule.md §1).
 *
 * 레이블 같은 콘텐츠 자리가 없다. 레이블이 필요하면 바깥(리스트 행 등)에서 조합하고, 단독으로 쓸 때는 `aria-label` 을 넘긴다.
 *
 * 상태: Figma `state` 의 `pressed` 는 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * `disabled` 는 `disabled` 로, Figma `selected` 는 `selected`(제어) 또는 `defaultSelected`(비제어)로 받는다.
 */
export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'role' | 'aria-checked' | 'type'> {
  /** 켜짐 여부(제어). 넘기면 `onSelectedChange` 로 값을 직접 바꿔야 한다. */
  selected?: boolean
  /** 처음 켜짐 여부(비제어). 기본값 false. */
  defaultSelected?: boolean
  /** 누를 때마다 바뀔 값으로 호출된다. 비활성이면 호출되지 않는다. */
  onSelectedChange?: (selected: boolean) => void
}
