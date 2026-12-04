import type { SkeletonCheckboxProps } from '../_SkeletonCheckbox'

/** Figma `checkbox` 의 `selected` variant. `'indeterminate'` 는 하위 항목이 일부만 선택된 상위 항목에 쓴다. */
export type CheckboxSelected = boolean | 'indeterminate'

/** 숨겨진 `<input>` 에 그대로 가는 속성(`name`·`value`·`disabled`·`onChange`·`ref` 등). 선택 값은 `selected` 로 받는다. */
type CheckboxInputProps = Omit<SkeletonCheckboxProps, 'size' | 'label' | 'icon' | 'checked' | 'defaultChecked' | 'data-state'>

/**
 * `checkbox` — 여러 항목 중 0개 이상을 고르는 체크박스. 선택돼도 색은 그대로이고 아이콘 모양만 바뀐다.
 *
 * 형태 prop(`size`·`label`)은 스켈레톤 타입을 참조로 파생한다 (design-to-dev-rule.md §5.3).
 *
 * 상태: Figma `state` 의 `pressed` 는 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * `disabled` 는 `disabled` 로, Figma `selected` 는 `selected`(제어) 또는 `defaultSelected`(비제어)로 받는다.
 */
export interface CheckboxProps extends CheckboxInputProps {
  /** 크기. 스켈레톤 `size` 를 그대로 노출한다. 기본값 `md`. */
  size?: SkeletonCheckboxProps['size']
  /** 레이블 텍스트. 스켈레톤 `label` 을 그대로 노출한다. */
  label?: SkeletonCheckboxProps['label']
  /** 선택 여부(제어). 넘기면 `onSelectedChange` 로 값을 직접 바꿔야 한다. */
  selected?: CheckboxSelected
  /** 처음 선택 여부(비제어). 기본값 false. */
  defaultSelected?: CheckboxSelected
  /**
   * 누를 때마다 바뀔 값으로 호출된다. 비활성이면 호출되지 않는다.
   * `indeterminate` 를 누르면 `true` 가 된다 (브라우저 기본 동작).
   */
  onSelectedChange?: (selected: boolean) => void
  /** `pressed` 를 주면 눌린 모양을 고정해서 보여준다 (스토리·문서용). */
  'data-state'?: 'pressed'
}
