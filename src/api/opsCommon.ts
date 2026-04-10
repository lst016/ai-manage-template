export interface SpringPage<T> {
  content?: T[]
  totalElements?: number
  number?: number
  size?: number
}

export interface NormalizedPage<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export function normalizeSpringPage<T>(page?: SpringPage<T> | null): NormalizedPage<T> {
  return {
    items: page?.content ?? [],
    total: page?.totalElements ?? 0,
    page: (page?.number ?? 0) + 1,
    pageSize: page?.size ?? (page?.content?.length ?? 0),
  }
}

export function toBackendPage(page?: number) {
  return Math.max((page ?? 1) - 1, 0)
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function stringifyJson(value: unknown) {
  if (typeof value === 'string') return value
  return JSON.stringify(value ?? {}, null, 2)
}

export function parseCommaSeparated(value?: string | null) {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function joinCommaSeparated(values: Array<string | number | null | undefined>) {
  return values
    .map((item) => (item == null ? '' : String(item).trim()))
    .filter(Boolean)
    .join(', ')
}

export function unwrapNested<T>(payload: unknown, key: string): T {
  if (payload && typeof payload === 'object' && key in payload) {
    return (payload as Record<string, T>)[key]
  }
  return payload as T
}

export function formatDateTime(value?: string | null) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN')
}

export function formatPercent(value: string | number | null | undefined) {
  if (value == null || value === '') return '-'
  return typeof value === 'number' ? `${value}%` : String(value)
}
