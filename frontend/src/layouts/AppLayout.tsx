import React, { useState } from 'react'
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { XChatContainer, PageConfig } from '../components/xchat'

const { Content } = Layout

function AppLayout() {
  // 全局页面配置状态
  const [currentPageConfig, setCurrentPageConfig] = useState<Partial<PageConfig>>({})

  // 配置变更处理
  const handleConfigChange = (config: Partial<PageConfig>) => {
    setCurrentPageConfig((prev) => ({
      ...prev,
      ...config,
    }))
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout>
        <Header />
        <Content style={{ margin: '16px' }}>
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

// 表格列配置
export interface TableColumn {
  title: string
  dataIndex: string
  dataType: 'input' | 'number' | 'date' | 'dateTime' | 'select' | 'textarea'
  width?: number
  render?: (value: any, record: any, index: number) => React.ReactNode
}

// 表单配置
export namespace Form {
  export interface BaseFormItemConfig {
    title: string
    field: string
    type: 'input' | 'number' | 'date' | 'dateTime' | 'dateRange' | 'select' | 'textarea'
    attrs?: {
      placeholder?: string
      options?: Array<{ label: string; value: any }>
      [key: string]: any
    }
    rules?: Array<{
      required?: boolean
      message?: string
      [key: string]: any
    }>
  }
}

export { default as XChatPanel } from '../components/template/xChat/XChatPanel'
export { default as StreamChatPanel } from '../components/template/xChat/StreamChatPanel'
