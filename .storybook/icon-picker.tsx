/**
 * Storybook 전용 — 아이콘을 받는 컴포넌트(`icon` · `leadingIcon` · `trailingIcon`)의 조작 패널.
 *
 * `.tsx` 라서 `tsconfig.app.json` 이 검사한다 (`preview.ts` 는 이 파일을 가져오지 않는다 — story-helpers.ts 머리말 참고).
 */
import type { ReactNode } from 'react'
import type { Decorator } from '@storybook/react'
import { COUNTRY_CODES, GLYPHS, PAYMENT_METHOD_TYPES, SOCIAL_PLATFORMS } from '@/assets/icons/manifest'
import type { CountryCode, GlyphName, PaymentMethodType, SocialPlatform } from '@/assets/icons/manifest'
import { BibGourmand } from '@/components/Icons/BibGourmand'
import { CountryFlag } from '@/components/Icons/CountryFlag'
import { Glyph } from '@/components/Icons/Glyph'
import { MichelinBadge } from '@/components/Icons/MichelinBadge'
import { MichelinStar } from '@/components/Icons/MichelinStar'
import { PaymentMethod } from '@/components/Icons/PaymentMethod'
import { SocialMediaIcons } from '@/components/Icons/SocialMediaIcons'

/** system·travel 글리프 196종 — Figma 섹션 순서. */
export const GLYPH_NAMES = Object.values(GLYPHS).flat() as GlyphName[]

/* ── 버튼: 글리프 이름 드롭다운 하나 ─────────────────────────────── */

const GLYPH_ELEMENTS = Object.fromEntries(GLYPH_NAMES.map((name) => [name, <Glyph name={name} />]))

/** `leadingIcon`·`trailingIcon` 용. arg 값은 글리프 이름이고, 그리기 직전에 `<Glyph name="…" />` 로 바뀐다. */
export const glyphArgType = {
  control: 'select',
  options: GLYPH_NAMES,
  mapping: GLYPH_ELEMENTS,
} as const

/* ── 아이콘 프레임·컨테이너: 종류 → 종류별 조작 ──────────────────── */

/** Figma `icon-frame-*` 의 `icon` 교체 목록에 있는 아이콘 컴포넌트 (Figma 이름 그대로). */
export const ICON_KINDS = [
  'glyph',
  'country-flag',
  'social-media-icons',
  'payment-method',
  'michelin-star',
  'michelin-badge',
  'bib-gourmand',
] as const

export type IconKind = (typeof ICON_KINDS)[number]

/** 컴포넌트 props 가 아니라 스토리에서 아이콘을 고르는 값이다. `withIconPicker` 가 `icon` 으로 바꾸고 지운다. */
export interface IconPickerArgs {
  iconKind: IconKind
  glyph: GlyphName
  countryCode: CountryCode
  platform: SocialPlatform
  flat: boolean
  paymentType: PaymentMethodType
}

export const iconPickerArgs: IconPickerArgs = {
  iconKind: 'glyph',
  glyph: 'sprout',
  countryCode: 'KR',
  platform: 'Facebook',
  flat: false,
  paymentType: 'VISA',
}

const table = { category: '아이콘 고르기 (스토리 전용)' }
const when = (kind: IconKind) => ({ arg: 'iconKind', eq: kind })

export const iconPickerArgTypes = {
  iconKind: {
    name: '아이콘 종류',
    description: 'Figma `icon` 교체 목록. 고른 종류의 조작이 아래에 나타난다.',
    control: 'select',
    options: ICON_KINDS,
    table,
  },
  glyph: { name: 'glyph', control: 'select', options: GLYPH_NAMES, if: when('glyph'), table },
  countryCode: { name: 'country-code', control: 'select', options: COUNTRY_CODES, if: when('country-flag'), table },
  platform: {
    name: 'platform',
    control: 'select',
    options: SOCIAL_PLATFORMS.map((p) => p.platform),
    if: when('social-media-icons'),
    table,
  },
  flat: { name: 'flat', control: 'boolean', if: when('social-media-icons'), table },
  paymentType: { name: 'type', control: 'select', options: PAYMENT_METHOD_TYPES, if: when('payment-method'), table },
  icon: { control: false },
} as const

function renderIcon(a: IconPickerArgs): ReactNode {
  switch (a.iconKind) {
    case 'glyph':
      return <Glyph name={a.glyph} />
    case 'country-flag':
      return <CountryFlag countryCode={a.countryCode} />
    case 'social-media-icons':
      return <SocialMediaIcons platform={a.platform} flat={a.flat} />
    case 'payment-method':
      return <PaymentMethod type={a.paymentType} />
    case 'michelin-star':
      return <MichelinStar />
    case 'michelin-badge':
      return <MichelinBadge />
    case 'bib-gourmand':
      return <BibGourmand />
  }
}

const PICKER_KEYS = Object.keys(iconPickerArgs)

/** 고른 아이콘을 `icon` arg 로 넣고, 고르기 값은 컴포넌트에 넘기지 않는다 (DOM 속성으로 새지 않게). */
export const withIconPicker: Decorator = (Story, { args }) => {
  const rest = Object.fromEntries(Object.entries(args).filter(([key]) => !PICKER_KEYS.includes(key)))
  return Story({ args: { ...rest, icon: renderIcon(args as unknown as IconPickerArgs) } })
}
