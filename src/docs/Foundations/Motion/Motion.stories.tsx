import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { motion } from 'motion/react'
import { BtnOutline } from '@/components/Button/BtnOutline'
import { MOTION, handoff, linear, spring } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { DocPage, withStoryNote } from '../DocPage'
import { CAPTION, CELL, HEAD, LABEL, TABLE } from '../docTable'
import { FIGMA } from '../docTokens'
import { NATIVE_TRANSITIONS } from './nativeTransitions'

/*
 * Figma `Motion` 페이지와 같은 문서 — `custom-motion` 표(+ 재생)와 spec 「커스텀 모션」, `native-motion` 표와 spec 「네이티브 모션」.
 * 커스텀 모션 표의 iOS·Android 값은 `src/lib/motion.ts` 에서 계산하고, 네이티브 모션 표는 Figma 표의 사본(`nativeTransitions.ts`)이다.
 */

/** Figma spec 「커스텀 모션」과 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const CUSTOM_GUIDE = `
- 커스텀 모션은 iOS·Android 기본 모션이 아니라 직접 정의한 모션이다 (버튼 누름, 스위치 등).
- 토큰은 곡선 × 시간이다. 곡선(curve)은 spring·linear 두 가지, 시간(duration)은 short·medium·long 세 가지가 있다.
- \`instant\` 는 전환 없이 바로 바뀐다는 뜻이다.
- 표의 iOS·Android 칸은 같은 토큰을 각 플랫폼의 값으로 옮긴 것이다. 어떤 프레임워크로 만들지는 개발에서 정한다.
- OS 의 '동작 줄이기'(접근성 설정)가 켜지면 크기·위치는 움직이지 않고 바로 바뀌며, 색·투명도 전환만 남는다.

「재생」으로 움직임을 보고, 「모두 재생」으로 여섯 개를 나란히 비교한다.
`

/** Figma spec 「네이티브 모션」과 같은 문장. 한쪽을 고치면 다른 쪽도 고친다. */
const NATIVE_GUIDE = `
- 네이티브 모션은 플랫폼이 그리는 화면 전환이다. 시간·곡선·경로를 우리가 정하지 않아서 유지 보수가 가장 적다. 화면 이동, dialog·bottom sheet 가 뜨고 닫히는 것처럼 화면 단위로 일어나는 것에 쓴다.
- 플랫폼 기본 전환과, HIG·Material 이 정해 둔 전환이 여기에 든다.
- navigation-indicator 의 animation 줄에 전환 칩으로 적는다.
- 칩은 들어가거나 뜰 때의 전환 하나만 적는다. 뒤로 가거나 닫힐 때는 플랫폼이 같은 전환을 반대 방향으로 재생하므로 따로 적지 않는다.
- 표의 「바꿀 수 있는 것」은 플랫폼이 설정으로 열어 둔 값이다 (예: bottom sheet 높이 72%). 바꿔도 네이티브이고, 칩은 그대로 두고 navigation-indicator 의 비고 줄에 적는다.
- 그 밖의 것을 바꾸거나 시간·곡선·경로를 정해야 하면 커스텀 모션이다. 한 플랫폼에서만 그렇더라도 커스텀 모션으로 적고, 플랫폼을 밝힌다.
- 화면 이동 칩(page.*)의 이름은 보이는 움직임이고, 두 플랫폼 모두 같은 모습으로 만든다. 화면 위에 뜨는 요소의 칩(overlay.*)은 그 요소의 플랫폼 기본 등장을 쓴다.
- 칩마다 쓰는 때가 정해져 있다. 표의 「쓰는 때」 밖에서는 쓰지 않는다. 화면 안 요소(이미지·텍스트 등)가 나타나고 사라지는 것은 칩이 아니라 커스텀 모션으로 적는다.
- 표의 iOS·Android 칸은 그 전환을 플랫폼에서 부르는 이름이다. 어떤 프레임워크로 만들지는 개발에서 정한다.
`

type Curve = 'spring' | 'linear'

const CURVES: Curve[] = ['spring', 'linear']
const PRESETS = Object.keys(MOTION) as MotionPreset[]
const TOKENS = CURVES.flatMap((curve) => PRESETS.map((preset) => ({ curve, preset, key: `${curve}/${preset}` })))

const USE: Record<Curve, string> = { spring: '크기·위치', linear: '색·투명도' }

/** 같은 프리셋의 iOS·Android 값을 표에 적을 글자로 — 프레임워크 코드가 아니라 값만. */
function platformValues(curve: Curve, preset: MotionPreset) {
  const values = handoff(preset)
  if (curve === 'spring') {
    const { duration, bounce } = values.spring.ios
    const { dampingRatio, stiffness } = values.spring.android
    return {
      ios: `spring · duration ${duration.toFixed(2)} · bounce ${bounce}`,
      android: `spring · dampingRatio ${dampingRatio} · stiffness ${stiffness.toFixed(1)}`,
    }
  }
  const { duration } = values.linear
  return {
    ios: `linear · ${duration}s`,
    android: `linear · ${Math.round(duration * 1000)}ms`,
  }
}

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
        <caption className={CAPTION}>custom-motion</caption>
        <thead>
          <tr>
            {['token', '쓰는 곳', '미리보기', '', 'iOS', 'Android'].map((label, i) => (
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
                <td className={CELL}>
                  <span className={LABEL}>{key}</span>
                </td>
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
      <caption className={CAPTION}>native-motion</caption>
      <thead>
        <tr>
          {['칩', '쓰는 때', '움직임', '바꿀 수 있는 것', 'iOS', 'Android'].map((label) => (
            <th key={label} className={HEAD}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {NATIVE_TRANSITIONS.map(({ chip, when, motion, adjustable, ios, android }) => (
          <tr key={chip}>
            <td className={CELL}>
              <span className={LABEL}>{chip}</span>
            </td>
            <td className={CELL}>{when}</td>
            <td className={CELL}>{motion}</td>
            <td className={CELL}>{adjustable}</td>
            <td className={CELL}>{ios}</td>
            <td className={CELL}>{android}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const meta = {
  title: 'Foundations/Motion',
  parameters: {
    layout: 'padded',
    docs: { page: DocPage, description: { component: 'Figma `Motion` 페이지와 같은 내용이다.' } },
    design: { type: 'figma', url: FIGMA + '4031-1369' },
  },
  decorators: [withStoryNote],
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
