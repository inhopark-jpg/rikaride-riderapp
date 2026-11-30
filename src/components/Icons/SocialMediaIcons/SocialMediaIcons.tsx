import { SOCIAL_PLATFORMS } from '@/assets/icons/manifest'
import { a11yProps, parseSvg, scopeIds, useSvgScope } from '@/lib/inline-svg'
import type { SocialMediaIconsProps } from './types'

/** src/assets/icons/social/{slug}.svg · {slug}.flat.svg — Figma 내보내기 그대로 (`?raw`). */
const FILES = import.meta.glob<string>('../../../assets/icons/social/*.svg', { query: '?raw', import: 'default', eager: true })

const SLUG = Object.fromEntries(SOCIAL_PLATFORMS.map((p) => [p.platform, p.slug])) as Record<string, string>

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

const painted = new Map<string, { attrs: Record<string, string>; inner: string }>()

function load(file: string, flat: boolean) {
  const hit = painted.get(file)
  if (hit) return hit
  const raw = FILES[`../../../assets/icons/social/${file}`]
  if (raw == null) throw new Error(`SocialMediaIcons: "${file}" 파일이 없습니다 — npm run icons:build`)
  const { attrs, inner } = parseSvg(raw)
  // flat=true 파일은 white 한 색뿐이다 (icons-build.mjs 확인). Figma 의 `inner/neutral/inverse/base` 를 currentColor 로 받는다.
  const value = { attrs, inner: flat ? inner.replace(/ fill="white"/g, ' fill="currentColor"') : inner }
  painted.set(file, value)
  return value
}

export function SocialMediaIcons({ platform = 'Facebook', flat = false, className, ...rest }: SocialMediaIconsProps) {
  const scope = useSvgScope()
  const { attrs, inner } = load(`${SLUG[platform]}${flat ? '.flat' : ''}.svg`, flat)
  return (
    <svg
      {...attrs}
      {...a11yProps(rest)}
      {...rest}
      className={cx(flat && 'text-inner-neutral-inverse-base', className)}
      data-platform={platform}
      data-flat={flat}
      dangerouslySetInnerHTML={{ __html: scopeIds(inner, scope) }}
    />
  )
}
