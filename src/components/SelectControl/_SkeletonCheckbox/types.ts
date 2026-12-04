import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from 'react'

/** `.skeleton/checkbox` 의 `size` variant. 레이블 텍스트 스텝과 아이콘 모드를 정한다. */
export type SkeletonCheckboxSize = 'lg' | 'md' | 'sm'

/**
 * `.skeleton/checkbox` — 체크박스의 형태(간격·아이콘 프레임·텍스트 스타일)만 정의한다.
 *
 * 루트는 `<label>` 이고, 그 안에 시각적으로 숨긴 실제 `<input type="checkbox">` · 아이콘 프레임 · 레이블 텍스트가 놓인다.
 * `className`·`style`·`data-state` 는 루트 `<label>` 에, 나머지 속성(`name`·`value`·`checked`·`onChange`·`ref` 등)은 `<input>` 에 붙는다.
 *
 * 스켈레톤은 색상을 소유하지 않는다 (component-structure-rule.md §1).
 * 글자색은 이 컴포넌트를 쓰는 템플릿이 `className` 으로 주입한다. 아이콘은 글자색(`currentColor`)을 따른다.
 */
export interface SkeletonCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children' | 'className' | 'style'> {
  /** 크기. lg = body b2 · md = body b3 · sm = body b4 (아이콘 모드는 같은 스텝 번호). */
  size?: SkeletonCheckboxSize
  /** 레이블 텍스트. */
  label?: ReactNode
  /** 아이콘 — 보통 `<Glyph name="…" />`. `icon-frame-body` 의 icon-wrap 높이에 맞춰 채워진다. */
  icon?: ReactNode
  /** 숨겨진 `<input>` 에 붙는 ref. */
  ref?: Ref<HTMLInputElement>
  /** 루트 `<label>` 에 덧붙는 클래스. 템플릿이 색을 주입할 때 쓴다. */
  className?: string
  /** 루트 `<label>` 의 인라인 스타일. */
  style?: CSSProperties
  /** 루트 `<label>` 에 그대로 붙는다. 스켈레톤은 값의 뜻을 모르고, 템플릿이 CSS 선택자로 쓴다. */
  'data-state'?: string
}
