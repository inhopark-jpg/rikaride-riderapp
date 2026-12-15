import { useCallback, useLayoutEffect, useRef, type ChangeEvent, type CSSProperties } from 'react'
import { Glyph } from '@/components/Icons/Glyph'
import { _SkeletonCheckbox } from '../_SkeletonCheckbox'
import type { CheckboxProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 색은 interactive 토큰만 쓴다 (color-token-rule.md §3). 선택돼도 색은 바뀌지 않는다 — `selected` 토큰을 쓰지 않는다.
 */

/** 글자·아이콘. 아이콘은 루트 글자색(`currentColor`)을 따른다. */
const INK = {
  default: 'text-interactive-ghost-inner-default',
  disabled: 'text-interactive-ghost-inner-disabled',
}

/**
 * 보일 글리프는 숨겨진 `<input>` 의 상태(`:checked`·`:indeterminate`)로 CSS 가 고른다.
 * React 상태가 아니라 input 을 보므로, 비제어로 쓰거나 브라우저가 값을 바꿔도 아이콘이 맞는다.
 * `indeterminate` 는 `checked` 와 별개 속성이라 indeterminate 가 켜져 있으면 checked 여부와 무관하게 indeterminate 를 보인다.
 */
const GLYPH = {
  unchecked: 'hidden group-has-[input:not(:checked):not(:indeterminate)]/checkbox:block',
  checked: 'hidden group-has-[input:checked:not(:indeterminate)]/checkbox:block',
  indeterminate: 'hidden group-has-[input:indeterminate]/checkbox:block',
}

/**
 * 눌림 (color-token-rule.md §4). 면이 없으므로 btn-ghost `overlay=none` 과 같은 방식으로,
 * **글자·아이콘 색 위에** `state/pressed/on-dark` 를 한 겹 덧칠한다 (Figma: 레이블과 아이콘 positive 의 fill 스택 = 위 눌림색, 아래 글자색).
 * - 글자: 위 눌림색·아래 글자색(`currentColor`) 두 겹을 background-image 로 깔고 글자 모양으로 오린다(background-clip: text).
 * - 아이콘: Glyph 의 positive 덧칠 레이어 색 `--glyph-positive-overlay` 를 눌림색으로 바꾼다.
 *
 * 루트가 `<label>` 이라 `:enabled` 가 없다. 실제 누름은 레이블을 누를 때(`:active`)와 키보드로 input 을 누를 때(`has-[input:active]`) 둘 다 잡는다.
 * `transition-pressed-ink`(index.css)의 "누를 때 즉시" 규칙은 `:enabled:active` 라 레이블에 걸리지 않으므로, 같은 조건에서 `transition-none` 으로 전환을 끈다.
 * `data-state="pressed"` 는 눌린 모양 고정 표시다. 비활성이면 이 클래스를 붙이지 않는다.
 *
 * 대괄호 속성(`[--glyph-positive-overlay:…]`, `[-webkit-text-fill-color:transparent]`)은 값이 토큰 var()·키워드뿐이라
 * CLAUDE.md 토큰 규칙 「함께 허용」에 해당한다. `--glyph-positive-overlay`·`--pressed-ink` 는 같은 절의 로컬 변수다.
 */
const PRESSED =
  'transition-pressed-ink active:transition-none has-[input:active]:transition-none ' +
  '**:data-[slot=label]:bg-(image:--pressed-ink) **:data-[slot=label]:bg-clip-text **:data-[slot=label]:[-webkit-text-fill-color:transparent] ' +
  'active:[--glyph-positive-overlay:var(--color-state-pressed-on-dark)] ' +
  'has-[input:active]:[--glyph-positive-overlay:var(--color-state-pressed-on-dark)] ' +
  'data-[state=pressed]:[--glyph-positive-overlay:var(--color-state-pressed-on-dark)]'

/** 레이블에 깔 두 겹 (위: 눌림색, 아래: 원래 글자색). BtnGhost 의 `PRESSED_INK` 와 같다. */
const PRESSED_INK = {
  '--pressed-ink':
    'linear-gradient(var(--glyph-positive-overlay), var(--glyph-positive-overlay)), linear-gradient(currentColor, currentColor)',
} as CSSProperties

/**
 * 여러 항목 중 0개 이상을 고르는 체크박스입니다.
 * - .skeleton/checkbox 를 감싸며, size·label 은 스켈레톤 속성을 노출해서 사용합니다.
 * - 아이콘 + 오른쪽 레이블 구조입니다 (interactive/ghost 그룹).
 * - selected=true 여도 색은 바뀌지 않고 아이콘 모양으로만 구분합니다.
 * - indeterminate: 하위 항목이 일부만 선택된 상위 항목에 사용합니다.
 *
 * 선택돼도 색은 그대로이고 아이콘 모양(`checkbox` · `checkbox-checked` · `checkbox-indeterminate`)만 바뀐다.
 * 레이블을 눌러도 바뀐다. `name`·`value` 를 주면 폼 제출에 그대로 실린다.
 *
 * ```tsx
 * <Checkbox label="약관에 동의합니다" selected={agreed} onSelectedChange={setAgreed} />
 * ```
 */
export function Checkbox({
  size = 'md',
  selected,
  defaultSelected = false,
  onSelectedChange,
  disabled = false,
  onChange,
  className,
  style,
  ref,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const controlled = selected !== undefined

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  // indeterminate 는 HTML 속성이 없어 DOM 속성으로만 걸 수 있다.
  // 제어: 렌더마다 `selected` 에 맞춘다. 비제어: 처음 한 번만 걸고, 그 뒤로는 브라우저가 바꾼 값을 그대로 둔다.
  useLayoutEffect(() => {
    if (controlled && inputRef.current) inputRef.current.indeterminate = selected === 'indeterminate'
  })
  useLayoutEffect(() => {
    if (!controlled && defaultSelected === 'indeterminate' && inputRef.current) inputRef.current.indeterminate = true
  }, [])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    // 제어인데 부모가 값을 바꾸지 않으면 다시 렌더되지 않으므로, 브라우저가 지운 indeterminate 를 여기서 되돌린다.
    // 부모가 값을 바꾸면 이어지는 렌더에서 위 effect 가 새 값으로 맞춘다.
    const next = event.currentTarget.checked
    if (controlled) event.currentTarget.indeterminate = selected === 'indeterminate'
    onSelectedChange?.(next)
  }

  return (
    <_SkeletonCheckbox
      {...rest}
      ref={setRef}
      size={size}
      disabled={disabled}
      checked={controlled ? selected === true : undefined}
      defaultChecked={controlled ? undefined : defaultSelected === true}
      onChange={handleChange}
      icon={
        <>
          <Glyph name="checkbox" className={GLYPH.unchecked} />
          <Glyph name="checkbox-checked" className={GLYPH.checked} />
          <Glyph name="checkbox-indeterminate" className={GLYPH.indeterminate} />
        </>
      }
      style={disabled ? style : { ...PRESSED_INK, ...style }}
      className={cx(
        'group/checkbox',
        disabled ? INK.disabled : INK.default,
        !disabled && PRESSED,
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    />
  )
}
