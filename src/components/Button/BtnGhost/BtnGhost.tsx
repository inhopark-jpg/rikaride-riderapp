import type { CSSProperties } from 'react'
import { _SkeletonBtn } from '../_SkeletonBtn'
import type { BtnGhostContent, BtnGhostOverlay, BtnGhostProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 색은 interactive 토큰만 쓴다 (color-token-rule.md §3). `brand` 는 `default` 와 같은 면·글자 토큰을 쓰고 글자만 브랜드 색이다.
 */

/** 면. 파괴적에는 `brand` 면이 없다(Figma `overlay=brand` 는 content default·brand 에만 있다). */
const SURFACE: Record<BtnGhostContent, Partial<Record<BtnGhostOverlay, string>>> = {
  default: {
    default: 'bg-interactive-ghost-surface-overlay-default',
    light: 'bg-interactive-ghost-surface-overlay-light',
    brand: 'bg-interactive-ghost-surface-overlay-brand',
  },
  brand: {
    default: 'bg-interactive-ghost-surface-overlay-default',
    light: 'bg-interactive-ghost-surface-overlay-light',
    brand: 'bg-interactive-ghost-surface-overlay-brand',
  },
  destructive: {
    default: 'bg-interactive-ghost-destructive-surface-overlay-default',
    light: 'bg-interactive-ghost-destructive-surface-overlay-light',
  },
}

/**
 * 글자·아이콘·로딩 점. 메인 텍스트와 아이콘은 루트 글자색을 따르고 보조 텍스트만 따로 지정한다.
 * `brand` 는 메인·보조 모두 브랜드 색 하나다 (`inner/brand`).
 */
const INNER: Record<BtnGhostContent, { main: string; sub: string; disabled: string }> = {
  default: {
    main: 'text-interactive-ghost-inner-default',
    sub: 'text-interactive-ghost-inner-subtle',
    disabled: 'text-interactive-ghost-inner-disabled',
  },
  brand: {
    main: 'text-interactive-ghost-inner-brand',
    sub: 'text-interactive-ghost-inner-brand',
    disabled: 'text-interactive-ghost-inner-disabled',
  },
  destructive: {
    main: 'text-interactive-ghost-destructive-inner-default',
    sub: 'text-interactive-ghost-destructive-inner-subtle',
    disabled: 'text-interactive-ghost-destructive-inner-disabled',
  },
}

/**
 * 눌림 (color-token-rule.md §4). `:active` 는 실제 누름, `data-state="pressed"` 는 눌린 모양 고정 표시.
 * - 면이 없을 때(`overlay=none`): 면은 그대로 없고, **글자·아이콘 색 위에** `state/pressed/on-dark` 를 한 겹 덧칠한다
 *   (Figma: 메인·보조 텍스트와 아이콘 positive 의 fill 스택 = 위 눌림색, 아래 글자색. content 3종 모두 같다).
 *   - 글자: 위 눌림색·아래 글자색(`currentColor`) 두 겹을 background-image 로 깔고 글자 모양으로 오린다(background-clip: text).
 *   - 아이콘: Glyph 의 positive 덧칠 레이어 색 `--glyph-positive-overlay` 를 눌림색으로 바꾼다.
 * - 면이 있을 때(`default`·`light`·`brand`, 떠 있는 버튼 포함): 면 위에 `state/pressed/on-light` 를 한 겹 덧칠한다.
 *   Figma 의 fill 스택(위: 눌림색, 아래: 면)과 같게 background-image 로 깔아서 글자 아래에 놓인다. 글자는 그대로다.
 *
 * 대괄호 속성(`[--glyph-positive-overlay:…]`, `[-webkit-text-fill-color:transparent]`)은 값이 토큰 var()·키워드뿐이라
 * CLAUDE.md 토큰 규칙 「함께 허용」에 해당한다. `--glyph-positive-overlay`·`--pressed-ink` 는 같은 절의 로컬 변수다.
 */
const PRESSED_ON_NONE =
  'transition-pressed-ink ' +
  '**:data-[slot=main-text]:bg-(image:--pressed-ink) **:data-[slot=main-text]:bg-clip-text **:data-[slot=main-text]:[-webkit-text-fill-color:transparent] ' +
  '**:data-[slot=sub-text]:bg-(image:--pressed-ink) **:data-[slot=sub-text]:bg-clip-text **:data-[slot=sub-text]:[-webkit-text-fill-color:transparent] ' +
  'enabled:active:[--glyph-positive-overlay:var(--color-state-pressed-on-dark)] ' +
  'data-[state=pressed]:[--glyph-positive-overlay:var(--color-state-pressed-on-dark)]'

/**
 * 글자에 깔 두 겹 (위: 눌림색, 아래: 그 글자의 원래 색). `currentColor` 는 쓰는 자리(메인·보조 텍스트)의 글자색으로 풀린다.
 * 두 겹은 평소에도 깔려 있고 `--glyph-positive-overlay` 만 투명 ↔ 눌림색으로 바뀐다. 이 변수는 index.css 에서 <color> 로
 * 등록되어 뗄 때 `linear/short` 로 전환되고(`transition-pressed-ink`, 누를 때는 즉시), 글자와 아이콘(Glyph)이 전환 중인 값을 물려받는다.
 */
const PRESSED_INK = {
  '--pressed-ink':
    'linear-gradient(var(--glyph-positive-overlay), var(--glyph-positive-overlay)), linear-gradient(currentColor, currentColor)',
} as CSSProperties
/** 투명 그라디언트를 늘 깔아 두고 색만 바꿔서, 눌림색이 누를 때 즉시 덮이고 뗄 때 `linear/short` 로 사라진다 (index.css `transition-pressed`). */
const PRESSED_ON_SURFACE =
  'bg-linear-to-r from-transparent to-transparent transition-pressed ' +
  'enabled:active:from-state-pressed-on-light enabled:active:to-state-pressed-on-light ' +
  'data-[state=pressed]:from-state-pressed-on-light data-[state=pressed]:to-state-pressed-on-light'

/**
 * 버튼 위계에서 가장 낮은 순위의 버튼입니다.
 * - 기본적으로 배경 색상이 없습니다. overlay 속성으로 연한 배경을 고를 수 있습니다 (none / default / light / brand).
 * - content=destructive: 로그아웃, 회원 탈퇴, 예약 취소처럼 되돌릴 수 없는 파괴적인 액션에 사용합니다.
 * - 아이콘, 메인 텍스트, 서브 텍스트를 넣은 형태와 더보기(말줄임) 형태를 지원합니다.
 * - floating=true 이면 기본으로 liquid-glass UI 를 적용합니다. liquid-glass UI 를 지원하지 않는 환경에서는 liquid-glass=false 를 대체로 씁니다.
 *
 * `liquid-glass=true` 는 웹에서 만들지 않는다 — iOS 는 Liquid Glass 를 쓴다.
 *
 * 아이콘 자리에는 `icon-frame-body` 가 들어 있어서, 버튼 `size` 에 맞춰 아이콘 크기가 정해진다.
 * `leadingIcon`·`trailingIcon` 에는 아이콘만 넘긴다 (`IconFrameBody` 로 감싸지 않는다).
 *
 * ```tsx
 * <BtnGhost mainText="다음" leadingIcon={<Glyph name="chevron-left" />} />
 * ```
 */
export function BtnGhost({
  content = 'default',
  floating = false,
  overlay = 'none',
  size = 'md',
  elementLayout = 'centered',
  loading = false,
  disabled = false,
  className,
  style,
  ...rest
}: BtnGhostProps) {
  // Figma 의 loading=true variant 는 state=default 에만 있다 — 로딩 중에는 비활성 색을 쓰지 않고 눌림도 보이지 않는다.
  const dimmed = disabled && !loading
  const pressable = !disabled && !loading
  // 떠 있는 버튼의 면은 항상 light 다.
  const surfaceKey: BtnGhostOverlay = floating ? 'light' : overlay
  const surface = SURFACE[content][surfaceKey]
  // 로딩 중 brand 는 default 글자색(Figma). destructive 는 모든 템플릿에서 destructive 잉크를 유지한다.
  const tone: BtnGhostContent = loading && content === 'brand' ? 'default' : content

  return (
    <_SkeletonBtn
      {...rest}
      size={size}
      elementLayout={elementLayout}
      loading={loading}
      disabled={disabled}
      style={pressable && !surface ? { ...PRESSED_INK, ...style } : style}
      subTextClassName={dimmed ? INNER[content].disabled : INNER[tone].sub}
      className={cx(
        surface,
        dimmed ? INNER[content].disabled : INNER[tone].main,
        floating && 'shadow-mid backdrop-blur-uniform-mid',
        pressable && (surface ? PRESSED_ON_SURFACE : PRESSED_ON_NONE),
        // 떠 있는 버튼만 눌리면 크기가 `PRESS_SCALE` 배로 줄어든다 (Figma 주석, index.css `pressed-scale`).
        pressable && floating && 'pressed-scale',
        // 로딩 중에는 눌리지 않으므로 pointer 커서를 쓰지 않는다.
        pressable ? 'cursor-pointer' : disabled && 'cursor-not-allowed',
        className,
      )}
    />
  )
}
