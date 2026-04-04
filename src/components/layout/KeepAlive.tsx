import { createElement, memo, useMemo } from 'react'
import { usePageStore, TabItem } from '@/store/usePageStore'
import { useAppStore } from '@/store/useAppStore'
import { pageComponentMap } from '@/routes/pageModules'
import { TabContext } from '@/hooks/useTabContext'

const TabPane = memo(({ tab, active }: { tab: TabItem; active: boolean; _lang?: string }) => {
  const Comp = pageComponentMap[tab.path]
  const ctxValue = useMemo(() => ({ path: tab.path, query: tab.query || {} }), [tab.path, tab.query])
  if (!Comp) return null
  return (
    <div
      style={{
        display: active ? 'flex' : 'none',
        flexDirection: 'column' as const,
        height: '100%',
        width: '100%',
        overflow: 'hidden',
      }}
    >
      <TabContext.Provider value={ctxValue}>
        {createElement(Comp)}
      </TabContext.Provider>
    </div>
  )
})

export default function KeepAlive() {
  const tabs = usePageStore((s) => s.tabs)
  const activeTab = usePageStore((s) => s.activeTab)
  const lang = useAppStore((s) => s.lang)

  return (
    <>
      {tabs.map((tab) => (
        <TabPane key={tab.tabKey} tab={tab} active={tab.tabKey === activeTab} _lang={lang} />
      ))}
    </>
  )
}
