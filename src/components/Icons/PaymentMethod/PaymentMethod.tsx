import { PAYMENT_METHODS } from '@/assets/icons/manifest'
import { a11yProps } from '@/lib/inline-svg'
import type { PaymentMethodProps } from './types'

/** src/assets/icons/payment/*.png — 빌드된 URL. */
const LOGOS = import.meta.glob<string>('../../../assets/icons/payment/*.png', { query: '?url', import: 'default', eager: true })

export function PaymentMethod({ type = 'VISA', ...rest }: PaymentMethodProps) {
  const { file, size, frame, logo } = PAYMENT_METHODS[type]
  return (
    <svg
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w} ${size.h}`}
      fill="none"
      {...a11yProps(rest)}
      {...rest}
      data-payment-method={type}
    >
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.w}
        height={frame.h}
        rx={frame.r}
        fillOpacity={frame.opacity}
        className="fill-surface-neutral-inverse-high"
      />
      <image
        href={LOGOS[`../../../assets/icons/payment/${file}`]}
        x={logo.x}
        y={logo.y}
        width={logo.w}
        height={logo.h}
        preserveAspectRatio="none"
      />
    </svg>
  )
}
