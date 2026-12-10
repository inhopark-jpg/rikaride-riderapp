import type { SVGProps } from 'react'

/**
 * `bib-gourmand` — 미쉐린 빕 구르망. Figma 에서 벡터라 SVG 로 받았고, 색은 SVG 파일 안에 고정되어 있다
 * (src/assets/icons/michelin/bib-gourmand.svg — 여러 색 아이콘과 같은 예외).
 *
 * 크기는 파일의 16×16 이고, icon-wrap 안에서는 `*:size-full` 로 채운다.
 */
export type BibGourmandProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'>
