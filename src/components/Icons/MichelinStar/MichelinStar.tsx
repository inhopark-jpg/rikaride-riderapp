import { MICHELIN } from '@/assets/icons/manifest'
import src from '@/assets/icons/michelin/michelin-star.png'
import type { MichelinStarProps } from './types'

export function MichelinStar({ alt = '', ...rest }: MichelinStarProps) {
  const { w, h } = MICHELIN['michelin-star']
  return <img src={src} width={w} height={h} alt={alt} draggable={false} {...rest} data-michelin="michelin-star" />
}
