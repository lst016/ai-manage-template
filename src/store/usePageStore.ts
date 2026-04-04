import { create } from 'zustand'
import { shallow } from 'zustand/shallow'
import type { PageMeta, PageTreeNode } from '@/types/pageMeta'

export interface TabItem {
  path: string
  tabKey: string
  title: string
  query?: Record<string, string>
  closable?: boolean
  multiOpen?: boolean
}

interface PageState {
  metas: Record<string, PageMeta>
  tabs: TabItem[]
  activeTab: string
  setMeta: (meta: PageMeta) => void
  addTab: (tab: Omit<TabItem, 'tabKey'> & { tabKey?: string }) => void
  removeTab: (tabKey: string) => void
  setActiveTab: (tabKey: string) => void
  closeOthers: (tabKey: string) => void
  closeRight: (tabKey: string) => void
  closeAll: () => void
}

function buildTabKey(path: string, query?: Record<string, string>, multiOpen?: boolean): string {
  if (!multiOpen || !query || !Object.keys(query).length) return path
  const sorted = Object.keys(query).sort().map((k) => `${k}=${query[k]}`).join('&')
  return `${path}?${sorted}`
}

export const usePageStore = create<PageState>((set) => ({
  metas: {},
  tabs: [],
  activeTab: '',
  setMeta: (meta) =>
    set((s) => {
      const prev = s.metas[meta.path]
      if (prev && shallow(prev, meta)) return s
      return { ...s, metas: { ...s.metas, [meta.path]: meta } }
    }, true),
  addTab: (tab) =>
    set((s) => {
      const key = tab.tabKey ?? buildTabKey(tab.path, tab.query, tab.multiOpen)
      if (tab.multiOpen) {
        if (s.tabs.some((t) => t.tabKey === key)) return { ...s, activeTab: key }
        return { ...s, tabs: [...s.tabs, { ...tab, tabKey: key }], activeTab: key }
      }
      const existing = s.tabs.find((t) => t.path === tab.path)
      if (existing) {
        const updated = s.tabs.map((t) =>
          t.path === tab.path ? { ...t, query: tab.query, tabKey: key } : t
        )
        return { ...s, tabs: updated, activeTab: key }
      }
      return { ...s, tabs: [...s.tabs, { ...tab, tabKey: key }], activeTab: key }
    }),
  removeTab: (tabKey) =>
    set((s) => {
      const idx = s.tabs.findIndex((t) => t.tabKey === tabKey)
      if (idx === -1) return s
      const next = s.tabs.filter((t) => t.tabKey !== tabKey)
      let active = s.activeTab
      if (active === tabKey && next.length) {
        active = next[Math.min(idx, next.length - 1)].tabKey
      }
      return { ...s, tabs: next, activeTab: active }
    }),
  setActiveTab: (tabKey) => set({ activeTab: tabKey }),
  closeOthers: (tabKey) =>
    set((s) => ({
      ...s,
      tabs: s.tabs.filter((t) => t.tabKey === tabKey || t.closable === false),
      activeTab: tabKey,
    })),
  closeRight: (tabKey) =>
    set((s) => {
      const idx = s.tabs.findIndex((t) => t.tabKey === tabKey)
      const next = s.tabs.filter((t, i) => i <= idx || t.closable === false)
      const active = next.some((t) => t.tabKey === s.activeTab) ? s.activeTab : tabKey
      return { ...s, tabs: next, activeTab: active }
    }),
  closeAll: () =>
    set((s) => {
      const pinned = s.tabs.filter((t) => t.closable === false)
      return { ...s, tabs: pinned, activeTab: pinned[0]?.tabKey ?? '' }
    }),
}))

export function buildPageTree(metas: Record<string, PageMeta>, permissionPaths: string[]): PageTreeNode[] {
  const all = Object.values(metas).filter((m) => {
    return permissionPaths.includes(m.path) && !m.hidden && m.isMenu
  })
  const map = new Map<string, PageTreeNode>()
  for (const m of all) map.set(m.path, { ...m, children: [] })
  const roots: PageTreeNode[] = []
  for (const node of map.values()) {
    if (node.parent && map.has(node.parent)) {
      map.get(node.parent)!.children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}
