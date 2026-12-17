import { _LoadingDotsLottie } from '@/components/Foundation/_LoadingDotsLottie'
import type { ScrimProps } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * 화면 전체를 덮어 아래 요소의 상호작용을 차단하는 딤드 레이어입니다.
 * - dialog, bottom sheet, modal 같은 오버레이 컴포넌트 아래에 함께 놓습니다.
 * - 반투명 배경으로 시선을 오버레이 위로 모으고, 뒤 콘텐츠와 시각적으로 분리합니다.
 * - 탭하면 오버레이를 닫는 dismiss 트리거로도 사용합니다.
 * - loading=true: 모든 화면 위에 띄우는 범용 로딩 UI 입니다. 화면 전환이나 데이터 로딩 중 상호작용을 막고 로딩 중임을 보여 줍니다.
 *
 * 부모 영역을 꽉 채우고(`absolute inset-0`), 덮은 영역의 클릭·터치는 이 레이어가 받아서 아래로 가지 않는다.
 * `loading` 이면 가운데에 로딩 점이 나오고 `aria-busy` 가 켜진다.
 *
 * ```tsx
 * <div className="relative">
 *   …화면…
 *   <Scrim loading />
 * </div>
 * ```
 */
export function Scrim({ loading = false, className, ...rest }: ScrimProps) {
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
      {loading && <_LoadingDotsLottie className="w-global-size-48 text-inner-neutral-fixed-pale-base" />}
    </div>
  )
}
