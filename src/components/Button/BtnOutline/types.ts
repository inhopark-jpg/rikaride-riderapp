import type { SkeletonBtnProps } from '../_SkeletonBtn'

/**
 * `btn-outline` 의 `content` variant. `brand` 는 브랜드 색 글자·아이콘, `destructive` 는 되돌릴 수 없는
 * 파괴적 액션(로그아웃, 회원 탈퇴, 예약 취소 등)용이다.
 */
export type BtnOutlineContent = 'default' | 'brand' | 'destructive'

/**
 * `btn-outline` — 테두리만 있는 아웃라인 버튼. Primary·Secondary 보다 강조가 낮은 액션에 쓴다.
 * 떠 있는(floating) 형태는 지원하지 않는다(Figma 사용 지침).
 *
 * 형태 prop(`size`·`elementLayout`·`loading`)은 스켈레톤 타입을 참조로 파생한다
 * (design-to-dev-rule.md §5.3). 나머지 표시 요소 prop(텍스트·아이콘·`show*`)은 스켈레톤 것을 그대로 받는다.
 *
 * 상태: 눌림은 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * 비활성은 `disabled`, 로딩은 `loading` 으로 받는다.
 */
export interface BtnOutlineProps
  extends Omit<SkeletonBtnProps, 'size' | 'elementLayout' | 'loading' | 'subTextClassName' | 'content'> {
  /** 일반 / 브랜드 / 파괴적. 파괴적에는 브랜드 색이 없다. */
  content?: BtnOutlineContent
  /** 버튼 크기. 스켈레톤 `size` 를 그대로 노출한다. */
  size?: SkeletonBtnProps['size']
  /** 내용 배치. 스켈레톤 `elementLayout` 을 그대로 노출한다. */
  elementLayout?: SkeletonBtnProps['elementLayout']
  /** 로딩 표시. 스켈레톤 `loading` 과 같은 값이며 템플릿이 색 규칙을 따로 갖는다. */
  loading?: SkeletonBtnProps['loading']
}
