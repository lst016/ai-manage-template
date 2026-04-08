import React, { useState } from 'react'
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { XChatContainer, PageConfig } from '../components/xchat'
import { useMobileMenu } from '../hooks/useMobileMenu'

const { Content } = Layout

function AppLayout() {
  // 全局页面配置状态
  const [currentPageConfig, setCurrentPageConfig] = useState<Partial<PageConfig>>({})

  // 移动端菜单状态
  const { mobileMenuOpen, openMobileMenu, closeMobileMenu, isMobileMode } = useMobileMenu()

  // 配置变更处理
  const handleConfigChange = (config: Partial<PageConfig>) => {
    setCurrentPageConfig((prev) => ({
      ...prev,
      ...config,
    }))
  }

  // 移动端菜单切换
  const handleMenuToggle = () => {
    if (mobileMenuOpen) {
      closeMobileMenu()
    } else {
      openMobileMenu()
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 侧边栏 - 桌面端 Sider / 移动端 Drawer */}
      <Sidebar
        mobileMenuOpen={isMobileMode ? mobileMenuOpen : undefined}
        onMobileMenuClose={isMobileMode ? closeMobileMenu : undefined}
      />

      <Layout>
        {/* 头部 - 移动端包含汉堡菜单按钮 */}
        <Header onMenuToggle={isMobileMode ? handleMenuToggle : undefined} />

        <Content style={{ 
          margin: isMobileMode ? '8px' : '16px',
          padding: isMobileMode ? '8px' : '16px',
          background: '#fff',
          borderRadius: isMobileMode ? 4 : 8,
        }}>
          <Outlet />
        </Content>
      </Layout>

      {/* 全局 XChat 组件 */}
      <XChatContainer
        pageConfig={currentPageConfig as PageConfig}
        onConfigChange={handleConfigChange}
      />
    </Layout>
  )
}

export default AppLayout
