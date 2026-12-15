import { _SkeletonBtn } from '../_SkeletonBtn'
import type { BtnPrimaryContent, BtnPrimaryProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 색은 interactive 토큰만 쓴다 (color-token-rule.md §3).
 */

/** 면. 떠 있는(floating) 버튼의 면은 토큰 이름이 `surface/overlay-light` 다. 비활성이어도 이 면을 유지하고 글자만 흐려진다 (Figma `floating=true, state=disabled`). */
const SURFACE: Record<BtnPrimaryContent, { base: string; overlayLight: string; disabled: string }> = {
  default: {
    base: 'bg-interactive-primary-surface-default',
    overlayLight: 'bg-interactive-primary-surface-overlay-light',
    disabled: 'bg-interactive-primary-surface-disabled',
  },
  destructive: {
    base: 'bg-interactive-primary-destructive-surface-default',
    overlayLight: 'bg-interactive-primary-destructive-surface-overlay-light',
    disabled: 'bg-interactive-primary-destructive-surface-disabled',
  },
}

/** 글자·아이콘·로딩 점. 메인 텍스트와 아이콘은 루트 글자색을 따르고, 보조 텍스트만 따로 지정한다. */
const INNER: Record<BtnPrimaryContent, { main: string; sub: string; disabled: string }> = {
  default: {
    main: 'text-interactive-primary-inner-default',
    sub: 'text-interactive-primary-inner-subtle',
    disabled: 'text-interactive-primary-inner-disabled',
  },
  destructive: {
    main: 'text-interactive-primary-destructive-inner-default',
    sub: 'text-interactive-primary-destructive-inner-subtle',
    disabled: 'text-interactive-primary-destructive-inner-disabled',
  },
}

/**
 * 눌림. 면 위에 `state/pressed/*` 를 한 겹 덧칠한다 (color-token-rule.md §4).
 * Figma 의 fill 스택(위: 눌림색, 아래: 면)과 같게 background-image 로 깔아서 글자 아래에 놓인다.
 * `:active` 는 실제 누름, `data-state="pressed"` 는 눌린 모양 고정 표시.
 * 투명 그라디언트를 늘 깔아 두고 색만 바꿔서, 눌림색이 누를 때 즉시 덮이고 뗄 때 `linear/short` 로 사라진다 (index.css `transition-pressed`).
 * 눌리면 크기가 `PRESS_SCALE` 배로 `spring/short` 를 따라 줄어든다 (index.css `pressed-scale`).
 * 일반 면(`interactive/primary` — 브랜드 대표색 면)은 on-brand, 파괴 면은 on-dark 를 쓴다.
 */
const PRESSED: Record<BtnPrimaryContent, string> = {
  default:
    'enabled:active:from-state-pressed-on-brand enabled:active:to-state-pressed-on-brand ' +
    'data-[state=pressed]:from-state-pressed-on-brand data-[state=pressed]:to-state-pressed-on-brand',
  destructive:
    'enabled:active:from-state-pressed-on-dark enabled:active:to-state-pressed-on-dark ' +
    'data-[state=pressed]:from-state-pressed-on-dark data-[state=pressed]:to-state-pressed-on-dark',
}

/**
 * 주요 액션을 위한 기본 버튼입니다.
 * - 페이지에서 가장 중요한 CTA(Call to Action)에 사용합니다.
 * - 브랜드 색상을 사용합니다.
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
 * <BtnPrimary mainText="다음" leadingIcon={<Glyph name="chevron-left" />} />
 * ```
 */
export function BtnPrimary({
  content = 'default',
  floating = false,
  size = 'md',
  elementLayout = 'centered',
  loading = false,
  disabled = false,
  className,
  ...rest
}: BtnPrimaryProps) {
  // Figma 의 loading=true variant 는 state=default 에만 있다 — 로딩 중에는 비활성 색을 쓰지 않고 눌림도 보이지 않는다.
  const dimmed = disabled && !loading
  const pressable = !disabled && !loading

  return (
    <_SkeletonBtn
      {...rest}
      size={size}
      elementLayout={elementLayout}
      loading={loading}
      disabled={disabled}
      subTextClassName={dimmed ? INNER[content].disabled : INNER[content].sub}
      className={cx(
        floating ? SURFACE[content].overlayLight : dimmed ? SURFACE[content].disabled : SURFACE[content].base,
        dimmed ? INNER[content].disabled : INNER[content].main,
        floating && 'shadow-mid backdrop-blur-uniform-mid',
        pressable && 'bg-linear-to-r from-transparent to-transparent transition-pressed pressed-scale',
        pressable && PRESSED[content],
        // 로딩 중에는 눌리지 않으므로 pointer 커서를 쓰지 않는다.
        pressable ? 'cursor-pointer' : disabled && 'cursor-not-allowed',
        className,
      )}
    />
  )
}
