import type { Meta, StoryObj } from '@storybook/react'
import { expect } from '@storybook/test'
import { THEMES } from '../../../../.storybook/story-helpers'
import { _PatternGradientLayer } from './_PatternGradientLayer'
import type { PatternGradientLayerDirection, PatternGradientLayerType } from './types'

const TYPES: PatternGradientLayerType[] = ['overlay', 'solid']
const DIRECTIONS: PatternGradientLayerDirection[] = ['down', 'up', 'left', 'right']

/** 진한 쪽 끝의 흐림 토큰 — 컴포넌트와 같은 기준 (Figma 스타일의 start/end 중 센 쪽). */
const STRONG_BLUR: Record<PatternGradientLayerDirection, string> = {
  down: '--blur-progressive-mid-down-start',
  up: '--blur-progressive-mid-up-end',
  left: '--blur-progressive-mid-left-end',
  right: '--blur-progressive-mid-right-start',
}

/** 같은 범위 안에서 var() 를 계산된 값으로 풀어 본다. */
function resolve(scope: Element, property: 'backgroundImage' | 'backdropFilter', value: string) {
  const probe = document.createElement('div')
  probe.style[property] = value
  scope.appendChild(probe)
  const resolved = getComputedStyle(probe)[property]
  probe.remove()
  return resolved
}

/** 그라디언트가 녹여 없애는 콘텐츠 — 줄무늬와 글자라 색이 사라지는 모양과 흐림이 드러난다. */
function Content() {
  return (
    <div className="grid size-size-240 grid-cols-4">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className={
            (i + Math.floor(i / 4)) % 2
              ? 'flex items-center justify-center bg-surface-brand-default-base text-style-body-bold-b3 text-inner-neutral-fixed-pale-base'
              : 'flex items-center justify-center bg-surface-neutral-default-lowest text-style-body-bold-b3 text-inner-neutral-default-base'
          }
        >
          Aa
        </span>
      ))}
    </div>
  )
}

/** 조합마다 그라디언트 토큰이 맞고, 흐림을 켰을 때만 진한 쪽 토큰 값으로 흐리는 층이 있는지. */
async function expectLayers(scope: HTMLElement) {
  const layers = scope.querySelectorAll<HTMLElement>('[data-slot="gradient-layer"]')
  await expect(layers.length).toBeGreaterThan(0)
  for (const layer of layers) {
    const { type, direction, blur } = layer.dataset as { type: PatternGradientLayerType; direction: PatternGradientLayerDirection; blur: string }
    const gradient = layer.querySelector<HTMLElement>('[data-slot="gradient"]')!
    await expect(getComputedStyle(gradient).backgroundImage).toBe(
      resolve(layer, 'backgroundImage', `var(--gradient-${type}-${direction})`),
    )
    // 덮인 영역을 꽉 채운다
    await expect(gradient.getBoundingClientRect().height).toBeCloseTo(layer.getBoundingClientRect().height, 0)
    const blurLayer = layer.querySelector<HTMLElement>('[data-slot="blur"]')
    if (blur === 'true') {
      await expect(getComputedStyle(blurLayer!).backdropFilter).toBe(resolve(layer, 'backdropFilter', `blur(var(${STRONG_BLUR[direction]}))`))
      await expect(getComputedStyle(blurLayer!).maskImage).toContain('linear-gradient')
    } else {
      await expect(blurLayer).toBeNull()
    }
    // 장식이라 클릭이 통과한다
    await expect(getComputedStyle(layer).pointerEvents).toBe('none')
  }
}

const meta = {
  title: 'Components/Foundations/_PatternGradientLayer',
  // 빌딩블록 — 앱 개발자가 직접 쓰지 않으므로 사이드바·문서에서 뺀다. 스토리와 play 검사는 그대로 남는다 (태그를 지우면 다시 보인다)
  tags: ['!dev', '!autodocs'],
  component: _PatternGradientLayer,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id=311-3315',
    },
  },
  args: { type: 'overlay', direction: 'down', backgroundBlur: false },
  argTypes: {
    type: { control: 'inline-radio', options: TYPES },
    direction: { control: 'inline-radio', options: DIRECTIONS },
    backgroundBlur: { control: 'boolean' },
  },
  render: (args) => (
    <div className="relative w-fit">
      <Content />
      <_PatternGradientLayer
        {...args}
        data-type={args.type ?? 'overlay'}
        data-direction={args.direction ?? 'down'}
        data-blur={String(args.backgroundBlur ?? false)}
        className="absolute inset-0"
      />
    </div>
  ),
} satisfies Meta<typeof _PatternGradientLayer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expectLayers(canvasElement)
  },
}

/** Figma 컴포넌트 셋의 16 variants — 줄: type × background-blur, 칸: direction. */
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-global-spacing-16">
      {TYPES.flatMap((type) =>
        [false, true].map((blur) => (
          <section key={`${type}-${blur}`} className="flex flex-col gap-global-spacing-4">
            <span className="text-style-body-regular-b6">
              type={type}, background-blur={String(blur)}
            </span>
            <div className="flex gap-global-spacing-16">
              {DIRECTIONS.map((direction) => (
                <div key={direction} className="flex flex-col gap-global-spacing-4">
                  <div className="relative w-fit">
                    <Content />
                    <_PatternGradientLayer
                      type={type}
                      direction={direction}
                      backgroundBlur={blur}
                      data-type={type}
                      data-direction={direction}
                      data-blur={String(blur)}
                      className="absolute inset-0"
                    />
                  </div>
                  <span className="text-style-body-regular-b6">{direction}</span>
                </div>
              ))}
            </div>
          </section>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-slot="gradient-layer"]').length).toBe(16)
    await expectLayers(canvasElement)
  },
}

/** 8개 모드 — 스톱 색(`styles/gradient/*`)이 모드를 따라간다 (다크에서는 어두운 색으로 녹는다). */
export const AllModes: Story = {
  args: { type: 'solid', direction: 'down', backgroundBlur: true },
  render: (args) => (
    <div className="flex flex-wrap gap-global-spacing-16">
      {THEMES.map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-global-spacing-4">
          <span className="text-style-body-regular-b6">{theme}</span>
          <div className="relative w-fit">
            <Content />
            <_PatternGradientLayer
              {...args}
              data-type={args.type}
              data-direction={args.direction}
              data-blur={String(args.backgroundBlur)}
              className="absolute inset-0"
            />
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('section[data-theme]').length).toBe(THEMES.length)
    await expectLayers(canvasElement)
  },
}
