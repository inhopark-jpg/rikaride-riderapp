import type { SVGProps } from 'react'
import type { PaymentMethodType } from '@/assets/icons/manifest'

export type { PaymentMethodType }

/**
 * `payment-method` — 결제수단 로고 4종.
 *
 * 로고는 Figma 의 이미지 fill 이라 PNG(3배)로 받아 그 자리에 놓는다 (src/assets/icons/payment/).
 * 뒤의 둥근 면(depth-1)은 `surface/neutral/inverse/high` 에 묶여 있어서 코드가 토큰으로 칠한다
 * (Figma 페인트 투명도 0.1 은 manifest 값 그대로).
 * 위치·크기 숫자는 Figma 에서 받은 manifest(`PAYMENT_METHODS`) 값이다.
 */
export interface PaymentMethodProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'type'> {
  /** Figma `type` 속성. 기본값은 Figma 와 같은 `VISA`. */
  type?: PaymentMethodType
}
