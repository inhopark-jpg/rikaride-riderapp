import { Description, Stories, Title } from '@storybook/blocks'

/**
 * Foundations 문서의 Docs 페이지 — 제목, 설명, 스토리 목록만 그린다.
 * 기본 페이지는 첫 스토리를 Primary 로 한 번 더 그리는데, 조절할 props(Controls)가 없는 표 문서라 같은 표가 연달아 두 번 나온다.
 */
export function DocPage() {
  return (
    <>
      <Title />
      <Description />
      <Stories />
    </>
  )
}
