import { useEffect } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { Tabs, Dropdown } from 'antd'
import { useTranslation } from 'react-i18next'
import { usePageStore } from '@/store/usePageStore'
import { appendIframeParams } from '@/utils/navigator'

export default function PageTabs() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { t } = useTranslation()
  const { tabs, activeTab, metas, addTab, removeTab, setActiveTab, closeOthers, closeRight, closeAll } = usePageStore()

  useEffect(() => {
    const path = location.pathname.replace(/^\//, '')
    const meta = metas[path]
    if (meta) {
      const query: Record<string, string> = {}
      searchParams.forEach((v, k) => { query[k] = v })
      addTab({
        path,
        title: meta.title,
        closable: true,
        multiOpen: meta.multiOpen,
        query: Object.keys(query).length ? query : undefined,
      })
    }
  }, [location.pathname, location.search, metas])

  const items = tabs.map((tab) => ({
    key: tab.tabKey,
    label: (
      <Dropdown
        trigger={['contextMenu']}
        menu={{
          items: [
            { key: 'closeOthers', label: t('tabs.closeOthers', '关闭其他'), onClick: () => closeOthers(tab.tabKey) },
            { key: 'closeRight', label: t('tabs.closeRight', '关闭右侧'), onClick: () => closeRight(tab.tabKey) },
            { key: 'closeAll', label: t('tabs.closeAll', '关闭所有'), onClick: () => closeAll() },
          ],
        }}
      >
        <span>
          {t(tab.title)}
          {tab.multiOpen && tab.query ? ` - ${Object.entries(tab.query).filter(([k]) => !['isIframe', 'isIframeTabPage'].includes(k)).map(([, v]) => v).join(',')}` : ''}
        </span>
      </Dropdown>
    ),
    closable: tab.closable !== false && tabs.length > 1,
  }))

  function tabKeyToUrl(tabKey: string) {
    return appendIframeParams('/' + tabKey)
  }

  return (
    <div
      style={{
        background: '#fff',
        margin: '16px 16px 0',
        padding: '6px 12px 0',
        borderRadius: '8px 8px 0 0',
        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
      }}
    >
      <Tabs
        type="editable-card"
        hideAdd
        activeKey={activeTab}
        items={items}
        onChange={(key) => {
          setActiveTab(key)
          navigate(tabKeyToUrl(key))
        }}
        onEdit={(key, action) => {
          if (action === 'remove' && typeof key === 'string') {
            removeTab(key)
            const updated = usePageStore.getState()
            if (updated.activeTab !== activeTab) {
              navigate(tabKeyToUrl(updated.activeTab))
            }
          }
        }}
        size="small"
        style={{ marginBottom: 0 }}
        tabBarStyle={{ marginBottom: 0 }}
      />
    </div>
  )
}
