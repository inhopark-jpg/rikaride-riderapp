/**
 * Foundations 문서 표의 공통 모양 — Figma 문서 표(진한 제목 막대 · 회색 머리 칸 · 흰 본문 칸 · 옅은 칸 테두리)와 느낌을 맞춘다.
 * 값은 Figma 표와 똑같이 옮기지 않고 가까운 토큰으로 쓴다. 그래야 다크 모드에서 표도 함께 바뀐다.
 */
const BORDER = 'border border-solid border-stroke-neutral-default-lowest'
const PAD = 'px-global-spacing-12 py-global-spacing-10'

export const CELL = `${BORDER} ${PAD} text-left align-middle`
export const TABLE = 'border-collapse bg-surface-neutral-default-base text-style-body-regular-b4 text-inner-neutral-default-base'
export const HEAD = `${BORDER} ${PAD} bg-surface-neutral-default-low text-center align-middle text-style-body-bold-b3`
/** 표 위에 붙은 제목 막대. */
export const CAPTION = `${BORDER} ${PAD} bg-surface-neutral-inverse-base text-center text-style-body-bold-b3 text-inner-neutral-inverse-base`
/** 제목 막대 안에서 덜 강조할 글자 (모드 이름 등). */
export const CAPTION_SUB = 'text-style-body-regular-b4 text-inner-neutral-inverse-low'
/** 줄 이름(토큰·스타일·프리셋 이름)을 감싸는 칩. */
export const LABEL = 'whitespace-nowrap rounded-global-radius-4 bg-surface-neutral-inverse-high px-global-spacing-6'
/** 값처럼 덜 강조할 글자. */
export const SUB = 'text-inner-neutral-default-low'
