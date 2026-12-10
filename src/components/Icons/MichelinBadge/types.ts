import type { ImgHTMLAttributes } from 'react'

/**
 * `michelin-badge` — 미쉐린 배지. Figma 의 이미지 fill 이라 PNG(3배)로 받아 둔 그림을 그대로 보여준다
 * (src/assets/icons/michelin/michelin-badge.png). 색은 그림 안에 있다.
 *
 * 크기는 Figma 컴포넌트 크기(16×16)이고, icon-wrap 안에서는 `*:size-full` 로 채운다.
 */
export interface MichelinBadgeProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'children'> {
  /** 대체 텍스트. 기본값 `""` (장식) — 뜻을 전해야 하면 넣는다. */
  alt?: string
}
