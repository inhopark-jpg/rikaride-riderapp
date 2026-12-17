import { useState, type MouseEvent } from 'react'
import { motion } from 'motion/react'
import { spring } from '@/lib/motion'
import type { SwitchProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 트랙과 knob 은 그래픽 요소라 interactive 대신 `surface/*` 를 빌려 쓴다 (color-token-rule.md §3 「차용」).
 * 토큰은 Figma 컴포넌트에 연결된 변수 그대로다.
 */

/** 트랙 면. 켜짐은 모드와 무관한 진한 파랑(`fixed-deep`), 꺼짐은 반대 톤 반투명 면. */
const TRACK = {
  off: 'bg-surface-neutral-inverse-higher',
  offDisabled: 'bg-surface-neutral-inverse-high',
  on: 'bg-surface-info-fixed-deep-base',
  onDisabled: 'bg-surface-info-fixed-deep-higher',
}

/**
 * 눌림. 트랙 위에 `state/pressed/*` 를 한 겹 덧칠한다 (color-token-rule.md §4).
 * Figma 의 fill 스택(위: 눌림색, 아래: 트랙)과 같게 background-image 로 깔아서 knob 아래에 놓인다.
 * `:active` 는 실제 누름, `data-state="pressed"` 는 눌린 모양 고정 표시.
 * 투명 그라디언트를 늘 깔아 두고 색만 바꿔서, 눌림색이 누를 때 즉시 덮이고 뗄 때 `linear/short` 로 사라진다 (index.css `transition-pressed`).
 * 같은 전환이 트랙 면 색에도 걸려서 켜고 끌 때 트랙 색이 knob 과 함께 바뀐다.
 * 꺼짐 트랙은 모드를 따라 뒤집히는 면이라 `on-light`, 켜짐 트랙은 모드와 무관한 진한 면(`fixed-deep`)이라 `on-fixed-dark` 다.
 */
const PRESSED = {
  off:
    'enabled:active:from-state-pressed-on-light enabled:active:to-state-pressed-on-light ' +
    'data-[state=pressed]:from-state-pressed-on-light data-[state=pressed]:to-state-pressed-on-light',
  on:
    'enabled:active:from-state-pressed-on-fixed-dark enabled:active:to-state-pressed-on-fixed-dark ' +
    'data-[state=pressed]:from-state-pressed-on-fixed-dark data-[state=pressed]:to-state-pressed-on-fixed-dark',
}

/**
 * on/off 를 즉시 전환하는 스위치입니다.
 * - 레이블 같은 콘텐츠가 없습니다. 레이블이 필요하면 바깥(리스트 행 등)에서 조합합니다.
 *
 * 켜지면 knob 이 오른쪽 끝으로 간다. 레이블이 없으므로 단독으로 쓸 때는 `aria-label` 을 넘긴다.
 *
 * 모션: knob 이동 — `spring/short`.
 *
 * ```tsx
 * <Switch aria-label="알림 받기" selected={on} onSelectedChange={setOn} />
 * ```
 */
export function Switch({
  selected,
  defaultSelected = false,
  onSelectedChange,
  disabled = false,
  onClick,
  className,
  ...rest
}: SwitchProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultSelected)
  const isOn = selected ?? uncontrolled

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (selected === undefined) setUncontrolled(!isOn)
    onSelectedChange?.(!isOn)
  }

  return (
    <button
      {...rest}
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={disabled}
      onClick={handleClick}
      className={cx(
        'inline-flex h-global-size-28 w-global-size-56 shrink-0 items-center rounded-global-radius-full p-global-spacing-2',
        'bg-linear-to-r from-transparent to-transparent transition-pressed',
        isOn ? 'justify-end' : 'justify-start',
        isOn ? (disabled ? TRACK.onDisabled : TRACK.on) : disabled ? TRACK.offDisabled : TRACK.off,
        !disabled && PRESSED[isOn ? 'on' : 'off'],
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      {/* 위치는 justify 로 정하고, `layout` 이 바뀐 위치까지의 이동을 그린다. */}
      <motion.span
        layout
        transition={spring('short')}
        data-slot="knob"
        className={cx(
          'size-global-size-24 shrink-0 rounded-global-radius-full shadow-low',
          disabled ? 'bg-surface-neutral-fixed-pale-highest' : 'bg-surface-neutral-fixed-pale-base',
        )}
      />
    </button>
  )
}
