import type { SkeletonBtnProps } from '../_SkeletonBtn'

/**
 * `btn-ghost` 의 `content` variant. `brand` 는 브랜드 색 글자·아이콘, `destructive` 는 되돌릴 수 없는
 * 파괴적 액션(로그아웃, 회원 탈퇴, 예약 취소 등)용이다.
 */
export type BtnGhostContent = 'default' | 'brand' | 'destructive'

/**
 * `btn-ghost` 의 `overlay` variant — 버튼 뒤에 까는 연한 면.
 * - `none`: 면 없음(기본). 눌렸을 때만 면이 생긴다.
 * - `default`: 부모 면 위를 어둡게 연하게 덮는다.
 * - `light`: 부모 면 위를 흰색으로 연하게 덮는다.
 * - `brand`: 부모 면 위를 브랜드 색으로 연하게 덮는다. 파괴적(`destructive`) 버튼에는 없다.
 */
export type BtnGhostOverlay = 'none' | 'default' | 'light' | 'brand'

/** 형태 prop(`size`·`elementLayout`·`loading`)은 스켈레톤 타입을 참조로 파생한다 (design-to-dev-rule.md §5.3). */
type BtnGhostSharedProps = Omit<
  SkeletonBtnProps,
  'size' | 'elementLayout' | 'loading' | 'subTextClassName' | 'content'
> & {
  /** 버튼 크기. 스켈레톤 `size` 를 그대로 노출한다. */
  size?: SkeletonBtnProps['size']
  /** 내용 배치. 스켈레톤 `elementLayout` 을 그대로 노출한다. */
  elementLayout?: SkeletonBtnProps['elementLayout']
  /** 로딩 표시. 스켈레톤 `loading` 과 같은 값이며 템플릿이 색 규칙을 따로 갖는다. */
  loading?: SkeletonBtnProps['loading']
}

/** 떠 있는 버튼 — 지도·사진 위에 뜨는 반투명 버튼. Figma 에서 `floating=true` 는 항상 `overlay=light` 다. */
type BtnGhostFloatingProps = {
  /** 떠 있는 버튼. 배경 블러와 그림자가 붙고 면은 항상 `light` 다. */
  floating: true
  content?: BtnGhostContent
  /** 떠 있는 버튼의 면은 `light` 하나뿐이다. */
  overlay?: 'light'
}

/** 떠 있지 않은 버튼 — `overlay` 로 면을 고른다. 파괴적에는 `brand` 면이 없다. */
type BtnGhostFlatProps = {
  floating?: false
} & (
  | { content?: 'default' | 'brand'; overlay?: BtnGhostOverlay }
  | { content: 'destructive'; overlay?: Exclude<BtnGhostOverlay, 'brand'> }
)

/**
 * `btn-ghost` — 버튼 위계에서 가장 낮은 순위의 버튼. 기본적으로 배경 색이 없다.
 *
 * `floating` 과 `overlay` 의 관계: `floating` 이 켜지면 `overlay` 는 항상 `light` 다(Figma variant 에
 * `floating=true` 는 `overlay=light` 만 있다). 떠 있지 않을 때는 `none`·`default`·`light`·`brand` 중에서 고른다.
 *
 * 상태: 눌림은 CSS `:active` 가 처리하고, `data-state="pressed"` 속성을 붙이면 눌린 모양을 고정해서 보여준다.
 * 비활성은 `disabled`, 로딩은 `loading` 으로 받는다.
 */
export type BtnGhostProps = BtnGhostSharedProps & (BtnGhostFloatingProps | BtnGhostFlatProps)
