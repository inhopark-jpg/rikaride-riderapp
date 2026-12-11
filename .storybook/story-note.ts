import { createElement, type ReactNode } from 'react'
import type { Decorator } from '@storybook/react'

// preview.ts 가 불러오는 파일이라 JSX 를 쓰지 않는다 (tsconfig.node 에 jsx 설정이 없다).
const h = createElement

const CODE = 'rounded-global-radius-4 bg-surface-neutral-default-low px-global-spacing-4'

/** 설명에 쓰는 인라인 문법 `코드`·**굵게** 만 그린다. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (/^`[^`]+`$/.test(part)) return h('code', { key: i, className: CODE }, part.slice(1, -1))
    if (/^\*\*[^*]+\*\*$/.test(part)) return h('strong', { key: i, className: 'text-style-body-bold-b4' }, part.slice(2, -2))
    return part
  })
}

/** 설명 문장 — 문단과 `- ` 목록(두 칸 들여쓰기로 한 단계 안쪽)만 쓰므로 그것만 그린다. */
function note(text: string): ReactNode {
  const blocks: ReactNode[] = []
  let items: ReactNode[] = []
  const flush = () => {
    if (items.length) {
      blocks.push(h('ul', { key: blocks.length, className: 'flex list-disc flex-col gap-global-spacing-4 pl-global-spacing-16' }, items))
    }
    items = []
  }
  for (const line of text.trim().split('\n')) {
    const item = line.match(/^( *)- (.*)$/)
    if (item) {
      items.push(h('li', { key: items.length, className: item[1] ? 'ml-global-spacing-16' : undefined }, inline(item[2])))
      continue
    }
    flush()
    if (line.trim()) blocks.push(h('p', { key: blocks.length }, inline(line)))
  }
  flush()
  // Docs 페이지 설명문과 같은 크기(14px)
  return h('div', { className: 'flex flex-col gap-global-spacing-8 text-style-body-regular-b4 text-inner-neutral-default-base' }, blocks)
}

/** 컴포넌트 JSDoc 의 첫 문단 = Figma description (storybook-rule.md §4). 그 아래 코드 사용법은 단독 화면에 띄우지 않는다. */
function firstParagraph(text: string | undefined): string | undefined {
  const first = text?.trim().split(/\n\s*\n/)[0]?.trim()
  return first || undefined
}

/**
 * 스토리 단독 화면에서 스토리 위에 설명을 띄운다 — Storybook 은 설명을 Docs 페이지에서만 보여주기 때문이다 (storybook-rule.md §4).
 * 고르는 순서: 스토리 JSDoc → meta 의 문서 설명(Foundations) → 컴포넌트 JSDoc 첫 문단.
 * Docs 페이지에서는 설명이 이미 있으므로 아무것도 더하지 않는다.
 */
export const withStoryNote: Decorator = (Story, { viewMode, parameters, component }) => {
  const description = parameters.docs?.description
  const docgen = (component as { __docgenInfo?: { description?: string } } | undefined)?.__docgenInfo
  const text: string | undefined =
    description?.story ?? description?.component ?? firstParagraph(docgen?.description)
  if (viewMode !== 'story' || !text) return h(Story)
  return h('div', { className: 'flex flex-col gap-global-spacing-16' }, note(text), h(Story))
}
