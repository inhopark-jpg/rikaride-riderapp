import type { CSSProperties } from 'react'
import tokensRaw from '../../../tokens/design-tokens.json?raw'
import themeCss from '@/styles/theme.css?raw'

/*
 * Foundations 문서가 읽는 토큰 — 값은 `design-tokens.json`, CSS 이름은 생성된 `theme.css` 에서 그대로 가져온다.
 * 문서에 값을 손으로 옮겨 적지 않으므로 Figma 에서 재추출하면 표도 따라 바뀐다.
 */

export const FIGMA = 'https://www.figma.com/design/1ga1MZBmvVR9fybjbr1W0a/Rider-App?node-id='

interface Leaf {
  $type: string
  $value: unknown
  $extensions?: { 'com.figma.modeValues'?: Record<string, unknown> }
}

type Tree = { [key: string]: unknown }

export const TOKENS = JSON.parse(tokensRaw) as Tree

const ALIAS = /^\{(.+)\}$/

function isLeaf(node: unknown): node is Leaf {
  return typeof node === 'object' && node !== null && '$value' in node
}

/** `a.b.c` 경로의 노드. */
export function node(path: string[]): unknown {
  return path.reduce<unknown>((at, key) => (at as Tree | undefined)?.[key], TOKENS)
}

/** 트리 아래 모든 토큰을 경로와 함께 (메타 키 `$…` 제외, 파일에 적힌 순서). */
export function leaves(tree: unknown, path: string[] = []): Array<{ path: string[]; leaf: Leaf }> {
  if (isLeaf(tree)) return [{ path, leaf: tree }]
  if (typeof tree !== 'object' || tree === null) return []
  return Object.entries(tree).flatMap(([key, child]) => (key.startsWith('$') ? [] : leaves(child, [...path, key])))
}

/** 컬렉션의 모드 이름 (`light/rikaride` …). */
export function modesOf(collection: string): string[] {
  const ext = (TOKENS[collection] as Tree)?.$extensions as Record<string, unknown> | undefined
  return (ext?.['com.figma.modes'] as string[] | undefined) ?? []
}

/** 그 모드에서 토큰이 가리키는 값. 다른 토큰을 가리키면 그 경로(`color-primitive/neutral/default/0`)도 함께. */
export function valueIn(leaf: Leaf, mode?: string): { value: unknown; alias?: string } {
  const raw = (mode && leaf.$extensions?.['com.figma.modeValues']?.[mode]) ?? leaf.$value
  const match = typeof raw === 'string' ? raw.match(ALIAS) : null
  if (!match) return { value: raw }
  const target = node(match[1].split('.'))
  if (!isLeaf(target)) return { value: raw }
  return { value: valueIn(target, mode).value, alias: match[1].replaceAll('.', '/') }
}

/** Figma 모드 이름 → 스토리 래퍼의 data 속성 값 (`light/rikaride` → `light-rikaride`). */
export const modeAttr = (mode: string) => mode.replace('/', '-')
export const attrMode = (attr: string) => attr.replace('-', '/')

/** theme.css 에 그 이름의 CSS 변수가 있는가. 없으면 문서가 없는 변수를 가리키지 않게 표시만 한다. */
export function hasVar(name: string): boolean {
  return themeCss.includes(`${name}:`)
}

/** `@utility {name}` 블록의 선언을 스타일 객체로 — Tailwind 가 동적 클래스 이름은 만들지 않아서 생성물에서 읽어 건다. */
export function utilityStyle(name: string): CSSProperties {
  const block = themeCss.match(new RegExp(`@utility ${name} \\{([^}]*)\\}`))?.[1] ?? ''
  return Object.fromEntries(
    block
      .split(';')
      .map((decl) => decl.split(':').map((part) => part.trim()))
      .filter(([prop, value]) => prop && value)
      .map(([prop, value]) => [prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()), value]),
  )
}
