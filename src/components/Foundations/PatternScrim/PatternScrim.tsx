import { _PatternLoadingDotsLottie } from '@/components/Foundations/_PatternLoadingDotsLottie'
import type { PatternScrimProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * `pattern-scrim` — 화면을 덮어 아래 요소의 상호작용을 막는 딤드 레이어.
 *
 * 부모 영역을 꽉 채우고(`absolute inset-0`), 덮은 영역의 클릭·터치는 이 레이어가 받아서 아래로 가지 않는다.
 * `loading` 이면 가운데에 로딩 점이 나오고 `aria-busy` 가 켜진다.
 *
 * ```tsx
 * <div className="relative">
 *   …화면…
 *   <PatternScrim loading />
 * </div>
 * ```
 */
export function PatternScrim({ loading = false, className, ...rest }: PatternScrimProps) {
  return (
    <div
      {...rest}
      data-slot="scrim"
      aria-busy={loading || undefined}
      className={cx(
        'absolute inset-0 flex items-center justify-center bg-surface-neutral-fixed-deep-higher backdrop-blur-uniform-mid',
        className,
      )}
    >
      {loading && <_PatternLoadingDotsLottie className="w-size-48 text-inner-neutral-fixed-pale-base" />}
    </div>
  )
}
