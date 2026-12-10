import { spring as springGenerator } from 'motion'
import type { Transition } from 'motion/react'

/*
 * 모션 값의 유일한 정본. 컴포넌트는 시간·곡선 숫자를 직접 쓰지 않고 여기 프리셋만 쓴다.
 * 실제 앱(iOS·Android)으로 넘길 값은 아래 `handoff()` 가 같은 프리셋에서 계산한다.
 * Figma `Motion` 페이지의 `custom-motion` 표는 이 파일의 사본이다.
 *
 * 토큰은 곡선 × 시간 — `spring/short`, `linear/medium` 처럼 부른다. 곡선(`spring`·`linear`)을 어디에 쓸지는 정해져 있지 않고
 * 모션마다 고른다. 전환 없이 바로 바뀌는 것은 `instant` 라 부른다.
 * - `spring(preset)` — 시간 + 튕김(bounce) 두 값이고, 세 플랫폼 모두 질량 1 인 같은 물리 모델이다.
 *   시작이 가장 빨라서(60ms 에 절반 이상) 색 변화에 쓰면 끊겨 보일 수 있다.
 * - `linear(preset)` — 일정한 속도.
 *
 * 스프링 환산:
 * - Motion `visualDuration` — 눈에 보이는 도착 시간. 내부에서 stiffness = (2π / (1.2 × visualDuration))² 로 바꾼다
 *   (motion-dom `spring.mjs`).
 * - iOS `duration`·`bounce` (SwiftUI `.spring`, UIKit `springDuration` 공통) — stiffness = (2π / duration)² 라서 duration 이 Motion 의 1.2배다.
 * - Android `dampingRatio`·`stiffness` (Compose `spring`, View `SpringForce` 공통) — dampingRatio = 1 − bounce. 질량 인자가 없다.
 * 프레임워크는 개발이 정하므로 값은 프레임워크와 무관한 이름으로만 넘긴다.
 *
 * bounce 는 0 이상으로만 쓴다. 음수(과감쇠)는 Motion 이 따로 보정해서 위 환산이 맞지 않는다.
 */

export const MOTION = {
  short: { visualDuration: 0.2, bounce: 0 },
  medium: { visualDuration: 0.3, bounce: 0 },
  long: { visualDuration: 0.6, bounce: 0 },
} as const

/** 누름 배율 — 눌린 버튼이 이 배율로 줄어든다. 전환은 `spring/short` 다 (index.css `pressed-scale`). */
export const PRESS_SCALE = 0.98

export type MotionPreset = keyof typeof MOTION

const PRESETS = Object.keys(MOTION) as MotionPreset[]

/** 스프링 곡선. Motion 컴포넌트의 `transition` 에 넘긴다 — `<motion.span layout transition={spring('short')} />`. */
export function spring(preset: MotionPreset): Transition {
  const { visualDuration, bounce } = MOTION[preset]
  return { type: 'spring', visualDuration, bounce }
}

/** 일정한 속도 곡선. Motion 컴포넌트의 `transition` 에 넘긴다 — `<motion.div animate={{ opacity }} transition={linear('medium')} />`. */
export function linear(preset: MotionPreset): Transition {
  return { duration: MOTION[preset].visualDuration, ease: 'linear' }
}

/**
 * CSS 용 값 — `--motion-spring-{preset}`·`--motion-linear-{preset}` 와 누름 배율 `--motion-press-scale`. 스타일 래퍼에 넣으면 CSS 에서 `var(…)` 로 쓴다.
 * spring 은 같은 스프링을 Motion 이 CSS 곡선(`linear()`)으로 바꾼 것이라, 시간이 스프링이 완전히 멈출 때까지로 `visualDuration` 보다 길다.
 */
export function motionCssVariables() {
  return Object.fromEntries([
    ...PRESETS.flatMap((preset) => {
      const { visualDuration, bounce } = MOTION[preset]
      return [
        [`--motion-spring-${preset}`, String(springGenerator(visualDuration, bounce))],
        [`--motion-linear-${preset}`, `${visualDuration * 1000}ms linear`],
      ]
    }),
    ['--motion-press-scale', String(PRESS_SCALE)],
  ])
}

/** 네이티브 핸드오프 값 — 같은 프리셋의 iOS·Android 스프링 값. */
export function handoff(preset: MotionPreset) {
  const { visualDuration, bounce } = MOTION[preset]
  const duration = visualDuration * 1.2
  return {
    spring: {
      ios: { duration, bounce },
      android: { dampingRatio: 1 - bounce, stiffness: ((2 * Math.PI) / duration) ** 2 },
    },
    linear: { duration: visualDuration },
  }
}
