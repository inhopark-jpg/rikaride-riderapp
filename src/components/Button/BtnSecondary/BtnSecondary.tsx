import { _SkeletonBtn } from '../_SkeletonBtn'
import type { BtnSecondaryContent, BtnSecondaryProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/*
 * 클래스는 Tailwind 가 소스에서 그대로 찾을 수 있도록 전부 완성된 문자열로 적는다.
 * 색은 interactive 토큰만 쓴다 (color-token-rule.md §3).
 */

/** 면. 떠 있는(floating) 버튼의 면은 토큰 이름이 `surface/overlay-light` 다. 비활성이어도 이 면을 유지하고 글자만 흐려진다 (Figma `floating=true, state=disabled`). */
const SURFACE: Record<BtnSecondaryContent, { base: string; overlayLight: string; disabled: string }> = {
  default: {
    base: 'bg-interactive-secondary-surface-default',
    overlayLight: 'bg-interactive-secondary-surface-overlay-light',
    disabled: 'bg-interactive-secondary-surface-disabled',
  },
  destructive: {
    base: 'bg-interactive-secondary-destructive-surface-default',
    overlayLight: 'bg-interactive-secondary-destructive-surface-overlay-light',
    disabled: 'bg-interactive-secondary-destructive-surface-disabled',
  },
}

/**
 * 테두리. Figma 의 선은 안쪽 stroke 라서 버튼 폭에 더해지지 않는다 — CSS border 는 폭을 늘리므로
 * 레이아웃에 영향이 없는 안쪽 링(inset ring)으로 그린다. 떠 있는 버튼에는 테두리가 없다.
 */
const STROKE: Record<BtnSecondaryContent, { base: string; disabled: string }> = {
  default: {
    base: 'inset-ring-1 inset-ring-interactive-secondary-stroke-default',
    disabled: 'inset-ring-1 inset-ring-interactive-secondary-stroke-disabled',
  },
  destructive: {
    base: 'inset-ring-1 inset-ring-interactive-secondary-destructive-stroke-default',
    disabled: 'inset-ring-1 inset-ring-interactive-secondary-destructive-stroke-disabled',
  },
}

/** 글자·아이콘·로딩 점. 메인 텍스트와 아이콘은 루트 글자색을 따르고, 보조 텍스트만 따로 지정한다. */
const INNER: Record<BtnSecondaryContent, { main: string; sub: string; disabled: string }> = {
  default: {
    main: 'text-interactive-secondary-inner-default',
    sub: 'text-interactive-secondary-inner-subtle',
    disabled: 'text-interactive-secondary-inner-disabled',
  },
  destructive: {
    main: 'text-interactive-secondary-destructive-inner-default',
    sub: 'text-interactive-secondary-destructive-inner-subtle',
    disabled: 'text-interactive-secondary-destructive-inner-disabled',
  },
}

/**
 * 눌림. 면 위에 `state/pressed/on-light` 를 한 겹 덧칠한다 (color-token-rule.md §4).
 * 일반·파괴 모두 같은 토큰이다 — 눌림 variant 4개를 `get_variable_defs` 로 확인했다.
 * Figma 의 fill 스택(위: 눌림색, 아래: 면)과 같게 background-image 로 깔아서 글자 아래에 놓인다.
 * `:active` 는 실제 누름, `data-state="pressed"` 는 눌린 모양 고정 표시.
 * 투명 그라디언트를 늘 깔아 두고 색만 바꿔서, 눌림색이 누를 때 즉시 덮이고 뗄 때 `linear/short` 로 사라진다 (index.css `transition-pressed`).
 * 눌리면 크기가 `PRESS_SCALE` 배로 `spring/short` 를 따라 줄어든다 (index.css `pressed-scale`).
 */
const PRESSED =
  'bg-linear-to-r from-transparent to-transparent transition-pressed pressed-scale ' +
  'enabled:active:from-state-pressed-on-light enabled:active:to-state-pressed-on-light ' +
  'data-[state=pressed]:from-state-pressed-on-light data-[state=pressed]:to-state-pressed-on-light'

/**
 * 주요 액션을 보완하는 보조 버튼입니다.
 * - Primary 버튼과 함께, 상대적으로 중요도가 낮은 액션에 사용합니다. Primary 없이 Secondary 만 단독으로 사용하지 않습니다.
 * - 중립적인 색상을 사용합니다.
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
 * <BtnSecondary mainText="다음" leadingIcon={<Glyph name="chevron-left" />} />
 * ```
 */
export function BtnSecondary({
  content = 'default',
  floating = false,
  size = 'md',
  elementLayout = 'centered',
  loading = false,
  disabled = false,
  className,
  ...rest
}: BtnSecondaryProps) {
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
        !floating && (dimmed ? STROKE[content].disabled : STROKE[content].base),
        dimmed ? INNER[content].disabled : INNER[content].main,
        floating && 'shadow-mid backdrop-blur-uniform-mid',
        pressable && PRESSED,
        // 로딩 중에는 눌리지 않으므로 pointer 커서를 쓰지 않는다.
        pressable ? 'cursor-pointer' : disabled && 'cursor-not-allowed',
        className,
      )}
    />
  )
}
