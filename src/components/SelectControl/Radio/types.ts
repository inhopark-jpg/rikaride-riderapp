import type { SkeletonRadioProps } from '../_SkeletonRadio'

/** 숨겨진 `<input>` 에 그대로 가는 속성(`name`·`value`·`disabled`·`onChange`·`ref` 등). 선택 값은 `selected` 로 받는다. */
type RadioInputProps = Omit<SkeletonRadioProps, 'size' | 'label' | 'icon' | 'checked' | 'defaultChecked' | 'data-state'>

/**
 * `radio` — 여러 항목 중 정확히 1개를 고르는 라디오 버튼. 선택돼도 색은 그대로이고 아이콘 모양만 바뀐다.
 *
 * 형태 prop(`size`·`label`)은 스켈레톤 타입을 참조로 파생한다 (design-to-dev-rule.md §5.3).
 *
 * 같은 `name` 을 준 라디오끼리 한 그룹이 된다. 하나를 고르면 나머지가 풀리고, 방향키로 옮겨 다니는 것은 브라우저 기본 동작이다.
 *
 * 상태: Figma `state` 의 `pressed` 는 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * `disabled` 는 `disabled` 로, Figma `selected` 는 `selected`(제어) 또는 `defaultSelected`(비제어)로 받는다.
 */
export interface RadioProps extends RadioInputProps {
  /** 크기. 스켈레톤 `size` 를 그대로 노출한다. 기본값 `md`. */
  size?: SkeletonRadioProps['size']
  /** 레이블 텍스트. 스켈레톤 `label` 을 그대로 노출한다. */
  label?: SkeletonRadioProps['label']
  /**
   * 선택 여부(제어). 넘기면 `onSelectedChange` 로 값을 직접 바꿔야 한다.
   * 그룹을 제어할 때는 그룹의 모든 라디오에 `selected` 를 준다.
   */
  selected?: boolean
  /** 처음 선택 여부(비제어). 기본값 false. */
  defaultSelected?: boolean
  /**
   * 이 라디오가 선택될 때 `true` 로 호출된다. 비활성이면 호출되지 않는다.
   * 같은 그룹의 다른 라디오가 선택돼 이 라디오가 풀릴 때는 호출되지 않는다 (브라우저가 change 이벤트를 보내지 않는다).
   */
  onSelectedChange?: (selected: boolean) => void
  /** `pressed` 를 주면 눌린 모양을 고정해서 보여준다 (스토리·문서용). */
  'data-state'?: 'pressed'
}
