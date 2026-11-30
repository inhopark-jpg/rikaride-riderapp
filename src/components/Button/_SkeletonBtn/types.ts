import type { ButtonHTMLAttributes, ReactNode } from 'react'

/** `.skeleton/btn` 의 `size` variant. 높이·좌우 padding·텍스트 스텝을 정한다. */
export type SkeletonBtnSize = 'xs' | 'sm' | 'md' | 'lg'

/** `.skeleton/btn` 의 `element-layout` variant. */
export type SkeletonBtnElementLayout = 'centered' | 'spread-out'

/**
 * `.skeleton/btn` — 모든 버튼의 형태(크기·레이아웃·표시 요소)만 정의한다.
 *
 * 스켈레톤은 색상을 소유하지 않는다 (component-structure-rule.md §1).
 * 배경·글자색·그림자 같은 skin 은 이 컴포넌트를 쓰는 템플릿이 `className` 과
 * `subTextClassName` 으로 주입한다.
 */
export interface SkeletonBtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** 버튼 크기. xs 36 · sm 40 · md 48 · lg 56. */
  size?: SkeletonBtnSize
  /** `centered` 는 내용을 가운데로 모으고, `spread-out` 은 아이콘을 양 끝으로 벌린다. */
  elementLayout?: SkeletonBtnElementLayout
  /**
   * 로딩 표시. 내용은 자리를 유지한 채 숨기고 가운데에 로딩 점(`_PatternLoadingDotsLottie`)을 보인다.
   * 로딩 중에는 클릭(Enter·Space 포함)이 `onClick` 으로 전달되지 않고 form submit 도 일어나지 않는다.
   * 네이티브 `disabled` 는 쓰지 않으므로 활성 색 그대로 보이고 `aria-busy` 가 붙는다.
   */
  loading?: boolean
  /** 메인 텍스트. */
  mainText?: ReactNode
  /** 메인 텍스트 옆의 보조 텍스트. */
  subText?: ReactNode
  /** 앞쪽 아이콘 — 보통 `<Glyph name="…" />`. `icon-frame-body` 의 icon-wrap 높이에 맞춰 채워진다. 색은 부모 글자색(`currentColor`)을 따른다. */
  leadingIcon?: ReactNode
  /** 뒤쪽 아이콘 — 보통 `<Glyph name="…" />`. */
  trailingIcon?: ReactNode
  /** 앞쪽 아이콘을 보일지. */
  showLeadingIcon?: boolean
  /** 메인 텍스트(와 보조 텍스트 묶음)를 보일지. */
  showMainText?: boolean
  /** 보조 텍스트를 보일지. 메인 텍스트가 숨겨지면 함께 숨겨진다. */
  showSubText?: boolean
  /** 뒤쪽 아이콘을 보일지. */
  showTrailingIcon?: boolean
  /** 보조 텍스트에만 덧붙는 클래스. 보조 텍스트색을 템플릿이 정할 때 쓴다. */
  subTextClassName?: string
}
