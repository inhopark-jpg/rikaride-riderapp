import { useEffect, useState } from 'react'
import { COUNTRY_FLAG_SIZES } from '@/assets/icons/manifest'
import { a11yProps, parseSvg, scopeIds, useSvgScope } from '@/lib/inline-svg'
import type { CountryCode, CountryFlagProps } from './types'

/*
 * src/assets/icons/flags/*.svg — Figma 내보내기 그대로 (`?raw`).
 * eager 가 아니라서 국기마다 별도 파일로 나뉘고, 그 국기를 처음 그릴 때 내려받는다 (앱 첫 화면 번들에 255개가 실리지 않는다).
 */
const FILES = import.meta.glob<string>('../../../assets/icons/flags/*.svg', { query: '?raw', import: 'default' })

/*
 * 토큰에 묶인 depth-1 레이어 두 개 (icons-build.mjs 가 국기마다 정확히 하나씩 있는지 확인한다).
 * 파일의 fill 값은 Figma 가 라이트 모드로 굳힌 것이라, 모드를 따라가도록 토큰 변수로 바꾼다.
 * 바깥 선의 `fill-opacity="0.1"` 은 토큰 색 자체의 투명도(10%)를 Figma 가 따로 적은 것이다. 토큰이 이미 투명도를
 * 갖고 있으므로 지운다 — 남기면 0.1 × 0.1 = 1% 로 그려진다.
 */
const FRAME = /(<\/mask>\n<path d="[^"]*") fill="[^"]*"\/>/
const STROKE = /(<path d="[^"]*") fill="[^"]*" fill-opacity="0\.1"( mask=)/

interface Painted {
  attrs: Record<string, string>
  inner: string
}

const painted = new Map<CountryCode, Painted>()
const loading = new Map<CountryCode, Promise<void>>()

/** Figma 컴포넌트 크기 (16×16 정사각형 — 국기는 그 안에 세로 가운데). 내려받기 전 빈 svg 의 자리 잡기에 쓴다. */
function box(code: CountryCode) {
  const { w, h } = COUNTRY_FLAG_SIZES[code]
  return { width: String(w), height: String(h), viewBox: `0 0 ${w} ${h}` }
}

function paint(raw: string): Painted {
  const { attrs, inner } = parseSvg(raw)
  return {
    attrs,
    inner: inner
      .replace(FRAME, '$1 style="fill:var(--color-inner-neutral-default-base)"/>')
      .replace(STROKE, '$1 style="fill:var(--color-stroke-neutral-default-lowest)"$2'),
  }
}

/** 같은 국기는 한 번만 내려받는다 — 동시에 여러 개가 그려져도 요청은 하나다. */
function load(code: CountryCode): Promise<void> {
  let task = loading.get(code)
  if (task == null) {
    const file = FILES[`../../../assets/icons/flags/${code}.svg`]
    if (file == null) throw new Error(`CountryFlag: "${code}" 파일이 없습니다 — npm run icons:build`)
    task = file().then((raw) => {
      painted.set(code, paint(raw))
    })
    loading.set(code, task)
  }
  return task
}

export function CountryFlag({ countryCode = 'KR', ...rest }: CountryFlagProps) {
  const scope = useSvgScope()
  const [, setLoaded] = useState(0)
  const value = painted.get(countryCode)

  useEffect(() => {
    if (painted.has(countryCode)) return
    let live = true
    load(countryCode).then(() => {
      if (live) setLoaded((n) => n + 1)
    })
    return () => {
      live = false
    }
  }, [countryCode])

  // 내려받는 동안에는 같은 크기의 빈 svg 로 자리를 잡아 둔다 — 다 받은 뒤 주변 레이아웃이 밀리지 않는다.
  if (value == null) {
    return <svg fill="none" xmlns="http://www.w3.org/2000/svg" {...box(countryCode)} {...a11yProps(rest)} {...rest} data-country-code={countryCode} />
  }
  return (
    <svg
      {...value.attrs}
      {...a11yProps(rest)}
      {...rest}
      data-country-code={countryCode}
      dangerouslySetInnerHTML={{ __html: scopeIds(value.inner, scope) }}
    />
  )
}
