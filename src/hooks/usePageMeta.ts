import { useMemo } from 'react'
import { useMatches, useParams } from 'react-router-dom'
import { useTranslation } from './useTranslation'
import { usePageStore } from '@/store/usePageStore'
import { useTabPath } from '@/hooks/useTabContext'
import type { PageMeta } from '@/types/pageMeta'
export function usePageMeta() {
  const matches = useMatches()
  const params = useParams()
  const tabPath = useTabPath()

  const path = useMemo<string | undefined>(() => {
    if (tabPath) return tabPath
    const match = matches[matches.length - 1] as any
    const id = match?.id ?? match?.route?.id
    return id ? String(id) : undefined
  }, [matches, tabPath])

  const meta = usePageStore((s) => (path ? s.metas[path] : undefined))
  const metas = usePageStore((s) => s.metas)

  const parents = useMemo<PageMeta[]>(() => {
    const list: PageMeta[] = []
    let current = meta?.parent ? metas[meta.parent] : undefined
    while (current) {
      list.unshift(current)
      current = current.parent ? metas[current.parent] : undefined
    }
    return list
  }, [meta, metas])

  const rawTitle = meta?.title ?? ''
  const title = useTranslation(rawTitle, params as any)

  return {
    meta,
    parents,
    title,
    t: useTranslation,
  }
}
