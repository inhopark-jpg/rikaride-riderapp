import { MICHELIN } from '@/assets/icons/manifest'
import src from '@/assets/icons/michelin/michelin-badge.png'
import type { MichelinBadgeProps } from './types'

export function MichelinBadge({ alt = '', ...rest }: MichelinBadgeProps) {
  const { w, h } = MICHELIN['michelin-badge']
  return <img src={src} width={w} height={h} alt={alt} draggable={false} {...rest} data-michelin="michelin-badge" />
}
