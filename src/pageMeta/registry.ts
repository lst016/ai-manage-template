import type { ComponentType } from 'react'

import type { PageMeta, PageModule } from '@/types/pageMeta'

export interface PageNode {
  meta: PageMeta
  component: ComponentType<any>
  parent?: PageNode
  children: PageNode[]
}


const pageMap = new Map<string, PageNode>()

export function registerPages(modules: Record<string, PageModule>) {
  pageMap.clear()

  Object.values(modules).forEach((mod) => {
    const { meta, component } = mod
    pageMap.set(meta.path, {
      meta,
      component,
      children: [],
    })
  })

  pageMap.forEach((node) => {
    const parentKey = node.meta.parent
    if (!parentKey) return
    const parent = pageMap.get(parentKey)
    if (!parent) return
    node.parent = parent
    parent.children.push(node)
  })
}

export function getPageByKey(key: string) {
  return pageMap.get(key)
}

export function getAllPages() {
  return Array.from(pageMap.values())
}
