import { memo, useMemo, useState, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, Input, Drawer, Button } from 'antd'
import type { MenuProps } from 'antd'
import { useTranslation } from 'react-i18next'
import { pinyin } from 'pinyin-pro'
import { useAppStore } from '@/store/useAppStore'
import { useShallow } from 'zustand/react/shallow'
import { usePageStore, buildPageTree } from '@/store/usePageStore'
import { PageTreeNode } from '@/types/pageMeta'
import { useAuthStore } from '@/store/useAuthStore'
import { MenuOutlined } from '@ant-design/icons'

function matchLabel(label: string, keyword: string, isZh: boolean): boolean {
  const k = keyword.trim().toLowerCase()
  if (!k) return true
  if (label.toLowerCase().includes(k)) return true
  if (isZh) {
    const py = pinyin(label, { toneType: 'none' }).replace(/\s/g, '').toLowerCase()
    if (py.includes(k)) return true
  }
  return false
}

type AntMenuItem = NonNullable<MenuProps['items']>[number]

function toMenuItems(nodes: PageTreeNode[], t: (k: string) => string, keyword: string, isZh: boolean): AntMenuItem[] {
  return nodes
    .filter((n) => {
      if (!keyword.trim()) return true
      if (matchLabel(t(n.title), keyword, isZh)) return true
      if (n.children.length) return n.children.some((c) => matchLabel(t(c.title), keyword, isZh))
      return false
    })
    .map((n) => {
      const children = n.children.length ? toMenuItems(n.children, t, keyword, isZh) : undefined
      return {
        key: '/' + n.path,
        icon: n.icon,
        label: t(n.title),
        children: children?.length ? children : undefined,
      }
    })
}

interface SideMenuProps {
  isMobileMode?: boolean
  mobileMenuOpen?: boolean
  onMobileMenuClose?: () => void
}

function SideMenu({ isMobileMode, mobileMenuOpen, onMobileMenuClose }: SideMenuProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const { lang, collapsed } = useAppStore(useShallow((s) => ({ lang: s.lang, collapsed: s.collapsed })))
  const metas = usePageStore((s) => s.metas)
  const [keyword, setKeyword] = useState('')

  const permissionPaths = useAuthStore(s => s.permissionPaths)
  const tree = useMemo(() => buildPageTree(metas, permissionPaths), [metas, permissionPaths])

  const menuItems = useMemo(() => {
    const isZh = lang === 'zh'
    return toMenuItems(tree, t, keyword, isZh)
  }, [tree, t, keyword, lang])

  const openKeys = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    const keys: string[] = []
    for (let i = 1; i < parts.length; i++) {
      keys.push('/' + parts.slice(0, i).join('/'))
    }
    return keys
  }, [location.pathname])

  const handleMenuClick = useCallback(({ key }: { key: string }) => {
    // 移动端点击菜单项后关闭 Drawer
    if (isMobileMode && onMobileMenuClose) {
      onMobileMenuClose()
    }
    navigate(key)
  }, [isMobileMode, onMobileMenuClose, navigate])

  // 移动端菜单内容
  const mobileMenuContent = (
    <>
      <div style={{ flexShrink: 0, padding: '8px 12px' }}>
        <Input
          placeholder={t('menu.searchPlaceholder')}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          allowClear
          style={{ fontSize: 12 }}
        />
      </div>
      <div className="scrollbar-hide" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </div>
    </>
  )

  // 移动端：渲染为 Drawer
  if (isMobileMode) {
    return (
      <Drawer
        title={t('layout.title')}
        placement="left"
        width={280}
        open={mobileMenuOpen}
        onClose={onMobileMenuClose}
        styles={{
          header: { padding: '12px 16px' },
          body: { padding: 0, display: 'flex', flexDirection: 'column', height: 'calc(100% - 57px)' }
        }}
        className="mobile-sidebar-drawer"
      >
        {mobileMenuContent}
      </Drawer>
    )
  }

  // 桌面端：渲染为内嵌菜单
  return (
    <>
      {!collapsed && (
        <div style={{ flexShrink: 0, padding: '8px 12px' }}>
          <Input
            placeholder={t('menu.searchPlaceholder')}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
            style={{ fontSize: 12 }}
          />
        </div>
      )}
      <div className="scrollbar-hide" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </div>
    </>
  )
}

export default memo(SideMenu)

// 导出汉堡菜单按钮组件（供 Header 使用）
export function MobileMenuButton({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      type="text"
      icon={<MenuOutlined />}
      onClick={onClick}
      aria-label="打开菜单"
    />
  )
}