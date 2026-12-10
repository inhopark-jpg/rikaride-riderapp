import type { ReactNode } from 'react'
import { Description, Stories, Title } from '@storybook/blocks'
import type { Decorator } from '@storybook/react'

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

const CODE = 'rounded-global-radius-4 bg-surface-neutral-default-low px-global-spacing-4'

/** 설명에 쓰는 인라인 문법 `코드`·**굵게** 만 그린다. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (/^`[^`]+`$/.test(part)) return <code key={i} className={CODE}>{part.slice(1, -1)}</code>
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="text-style-body-bold-b4">{part.slice(2, -2)}</strong>
    return part
  })
}

/** 설명 문장 — 문단과 `- ` 목록(두 칸 들여쓰기로 한 단계 안쪽)만 쓰므로 그것만 그린다. */
function Note({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let items: ReactNode[] = []
  const flush = () => {
    if (items.length) blocks.push(<ul key={blocks.length} className="flex list-disc flex-col gap-global-spacing-4 pl-global-spacing-16">{items}</ul>)
    items = []
  }
  for (const line of text.trim().split('\n')) {
    const item = line.match(/^( *)- (.*)$/)
    if (item) {
      items.push(<li key={items.length} className={item[1] ? 'ml-global-spacing-16' : undefined}>{inline(item[2])}</li>)
      continue
    }
    flush()
    if (line.trim()) blocks.push(<p key={blocks.length}>{inline(line)}</p>)
  }
  flush()
  // Docs 페이지 설명문과 같은 크기(14px)
  return <div className="flex flex-col gap-global-spacing-8 text-style-body-regular-b4 text-inner-neutral-default-base">{blocks}</div>
}

/**
 * 스토리 단독 화면에서 표 위에 설명을 띄운다 — Storybook 은 설명을 Docs 페이지에서만 보여주기 때문이다.
 * 스토리 설명이 없으면 그 문서 전체 설명을 띄운다. Docs 페이지에서는 설명이 이미 있으므로 아무것도 더하지 않는다.
 */
export const withStoryNote: Decorator = (Story, { viewMode, parameters }) => {
  const description = parameters.docs?.description
  const text: string | undefined = description?.story ?? description?.component
  if (viewMode !== 'story' || !text) return <Story />
  return (
    <div className="flex flex-col gap-global-spacing-16">
      <Note text={text} />
      <Story />
    </div>
  )
}
