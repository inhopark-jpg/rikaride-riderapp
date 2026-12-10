import type { SkeletonBtnProps } from '../_SkeletonBtn'

/** `btn-secondary` 의 `content` variant. `destructive` 는 되돌릴 수 없는 파괴적 액션(로그아웃, 회원 탈퇴, 예약 취소 등)용이다. */
export type BtnSecondaryContent = 'default' | 'destructive'

/**
 * `btn-secondary` — 주요 액션을 보완하는 보조 버튼. 중요도가 낮은 액션에 쓴다.
 * Primary 버튼과 함께 쓰며 Secondary 단독으로 쓰지 않는다(Figma 사용 지침).
 *
 * 형태 prop(`size`·`elementLayout`·`loading`)은 스켈레톤 타입을 참조로 파생한다
 * (design-to-dev-rule.md §5.3). 나머지 표시 요소 prop(텍스트·아이콘·`show*`)은 스켈레톤 것을 그대로 받는다.
 *
 * 상태: 눌림은 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * 비활성은 `disabled`, 로딩은 `loading` 으로 받는다.
 */
export interface BtnSecondaryProps
  extends Omit<SkeletonBtnProps, 'size' | 'elementLayout' | 'loading' | 'subTextClassName' | 'content'> {
  /** 일반 / 파괴적. 색이 `interactive/secondary` 와 `interactive/secondary-destructive` 로 갈린다. */
  content?: BtnSecondaryContent
  /** 지도·사진 위에 떠 있는 반투명 버튼. 테두리 대신 배경 블러와 그림자가 붙는다. */
  floating?: boolean
  /** 버튼 크기. 스켈레톤 `size` 를 그대로 노출한다. */
  size?: SkeletonBtnProps['size']
  /** 내용 배치. 스켈레톤 `elementLayout` 을 그대로 노출한다. */
  elementLayout?: SkeletonBtnProps['elementLayout']
  /** 로딩 표시. 스켈레톤 `loading` 과 같은 값이며 템플릿이 색 규칙을 따로 갖는다. */
  loading?: SkeletonBtnProps['loading']
}
