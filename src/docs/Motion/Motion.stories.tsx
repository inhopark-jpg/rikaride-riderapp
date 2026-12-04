import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { motion } from 'motion/react'
import { BtnOutline } from '@/components/Button/BtnOutline'
import { MOTION, handoff, linear, spring } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { NATIVE_TRANSITIONS } from './nativeTransitions'

/*
 * Figma `Motion` 페이지와 같은 문서 — `custom-motion` 표(+ 재생)와 spec 「커스텀 모션」, `native-motion` 표와 spec 「네이티브 모션」.
 * 커스텀 모션 표의 iOS·Android 값은 `src/lib/motion.ts` 에서 계산하고, 네이티브 모션 표는 Figma 표의 사본(`nativeTransitions.ts`)이다.
 */

const FIGMA = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id='

/** Figma spec 「커스텀 모션」과 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const CUSTOM_GUIDE = `
- 커스텀 모션은 iOS·Android 기본 모션이 아니라 직접 정의한 모션이다 (버튼 누름, 스위치 등).
- 토큰은 곡선 × 시간이다. 곡선(curve)은 spring·linear 두 가지, 시간(duration)은 short·medium·long 세 가지가 있다.
- \`instant\` 는 전환 없이 바로 바뀐다는 뜻이다.
- OS 의 '동작 줄이기'(접근성 설정)가 켜지면 크기·위치는 움직이지 않고 바로 바뀌며, 색·투명도 전환만 남는다.

「재생」으로 움직임을 보고, 「모두 재생」으로 여섯 개를 나란히 비교한다.
`

/** Figma spec 「네이티브 모션」과 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const NATIVE_GUIDE = `
- 네이티브 모션은 iOS·Android 가 기본으로 제공하는 전환을 그대로 쓰는 모션이다 — 화면 이동, dialog·bottom sheet·tooltip 이 뜨고 닫히는 것처럼 화면 단위로 일어나는 것. 시간·곡선을 따로 정하지 않는다.
- navigation-indicator 의 animation 줄에 전환 칩으로 적는다.
- 칩 이름은 움직임이 아니라 이동의 의미다. 같은 칩이라도 iOS 와 Android 의 실제 움직임은 다를 수 있고, 각 플랫폼의 기본값을 따른다. 플랫폼마다 어떻게 보이는지는 아래 표에 있다.
- 칩마다 쓰는 때가 정해져 있다. 표의 「쓰는 때」 밖에서는 쓰지 않는다. 화면 안 요소(이미지·텍스트 등)가 나타나고 사라지는 것은 칩이 아니라 커스텀 모션으로 적는다.
- 한 플랫폼이라도 기본 전환이 없으면 칩을 만들지 않고 커스텀 모션으로 적는다.
`

type Curve = 'spring' | 'linear'

const CURVES: Curve[] = ['spring', 'linear']
const PRESETS = Object.keys(MOTION) as MotionPreset[]
const TOKENS = CURVES.flatMap((curve) => PRESETS.map((preset) => ({ curve, preset, key: `${curve}/${preset}` })))

const USE: Record<Curve, string> = { spring: '크기·위치', linear: '색·투명도' }

/** 같은 프리셋의 SwiftUI·Compose 표현을 표에 적을 글자로. */
function platformValues(curve: Curve, preset: MotionPreset) {
  const values = handoff(preset)
  if (curve === 'spring') {
    const { duration, bounce } = values.spring.swiftUI
    const { dampingRatio, stiffness } = values.spring.compose
    return {
      ios: `.spring(duration: ${duration.toFixed(2)}, bounce: ${bounce})`,
      android: `spring(dampingRatio = ${dampingRatio}f, stiffness = ${stiffness.toFixed(1)}f)`,
    }
  }
  const { duration } = values.linear
  return {
    ios: `.linear(duration: ${duration})`,
    android: `tween(${Math.round(duration * 1000)}, easing = LinearEasing)`,
  }
}

const CELL = 'border border-solid border-stroke-neutral-default-low p-global-spacing-12 text-left align-middle'
const TABLE = 'border-collapse bg-surface-neutral-default-base text-style-body-regular-b6 text-inner-neutral-default-base'
const HEAD = `${CELL} text-style-body-medium-b6`

/**
 * 여섯 토큰 모두 같은 움직임(원이 트랙 끝으로 이동)으로 보여서 곡선·시간 차이만 비교되게 한다 — 곡선을 어디에 쓸지는 정해져 있지 않다.
 * 위치는 justify 로 정하고 `layout` 이 이동을 그린다 (Switch knob 과 같은 방식).
 */
function Preview({ curve, preset, on }: { curve: Curve; preset: MotionPreset; on: boolean }) {
  return (
    <span
      data-on={on}
      className={`flex w-size-240 rounded-global-radius-full bg-surface-neutral-default-lower ${on ? 'justify-end' : 'justify-start'}`}
    >
      <motion.span
        layout
        transition={curve === 'spring' ? spring(preset) : linear(preset)}
        className="size-size-24 rounded-global-radius-full bg-surface-brand-default-base"
      />
    </span>
  )
}

function TokenTable() {
  const [on, setOn] = useState<Record<string, boolean>>({})
  const allOn = TOKENS.every(({ key }) => on[key])

  return (
    <div className="flex w-fit flex-col gap-global-spacing-16">
      <BtnOutline
        size="sm"
        mainText="모두 재생"
        className="self-start"
        onClick={() => setOn(Object.fromEntries(TOKENS.map(({ key }) => [key, !allOn])))}
      />
      <table className={TABLE}>
        <thead>
          <tr>
            {['token', '쓰는 곳', '미리보기', '', 'iOS (SwiftUI)', 'Android (Compose)'].map((label, i) => (
              <th key={i} className={HEAD}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TOKENS.map(({ curve, preset, key }) => {
            const { ios, android } = platformValues(curve, preset)
            return (
              <tr key={key}>
                <td className={`${CELL} text-style-body-medium-b6`}>{key}</td>
                <td className={`${CELL} text-inner-neutral-default-low`}>{USE[curve]}</td>
                <td className={CELL}>
                  <Preview curve={curve} preset={preset} on={!!on[key]} />
                </td>
                <td className={CELL}>
                  <BtnOutline
                    size="sm"
                    mainText="재생"
                    aria-label={`${key} 재생`}
                    onClick={() => setOn((prev) => ({ ...prev, [key]: !prev[key] }))}
                  />
                </td>
                <td className={CELL}>{ios}</td>
                <td className={CELL}>{android}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function NativeTransitionTable() {
  return (
    <table className={TABLE}>
      <thead>
        <tr>
          {['칩', '쓰는 때', 'iOS', 'Android'].map((label) => (
            <th key={label} className={HEAD}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {NATIVE_TRANSITIONS.map(({ chip, when, ios, android }) => (
          <tr key={chip}>
            <td className={`${CELL} text-style-body-medium-b6`}>{chip}</td>
            <td className={CELL}>{when}</td>
            <td className={CELL}>{ios}</td>
            <td className={CELL}>{android}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const meta = {
  title: 'Motion',
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Figma `Motion` 페이지와 같은 내용이다.' } },
    design: { type: 'figma', url: FIGMA + '4031-1369' },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const CustomMotion: Story = {
  name: 'Custom Motion',
  parameters: { docs: { description: { story: CUSTOM_GUIDE } } },
  render: () => <TokenTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: '모두 재생' }))
    for (const el of canvasElement.querySelectorAll('[data-on]')) await expect(el.getAttribute('data-on')).toBe('true')
    await userEvent.click(canvas.getByRole('button', { name: 'spring/short 재생' }))
    await expect(canvasElement.querySelector('[data-on="false"]')).not.toBeNull()
  },
}

export const NativeMotion: Story = {
  name: 'Native Motion',
  parameters: { docs: { description: { story: NATIVE_GUIDE } } },
  render: () => <NativeTransitionTable />,
}
