import raw from '@/assets/icons/michelin/bib-gourmand.svg?raw'
import { a11yProps, parseSvg, scopeIds, useSvgScope } from '@/lib/inline-svg'
import type { BibGourmandProps } from './types'

export function BibGourmand(props: BibGourmandProps) {
  const scope = useSvgScope()
  const { attrs, inner } = parseSvg(raw)
  return (
    <svg
      {...attrs}
      {...a11yProps(props)}
      {...props}
      data-michelin="bib-gourmand"
      dangerouslySetInnerHTML={{ __html: scopeIds(inner, scope) }}
    />
  )
}
