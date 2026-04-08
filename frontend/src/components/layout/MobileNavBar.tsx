import React from 'react'
import { Button } from 'antd'
import { MenuOutlined } from '@ant-design/icons'
import { useMobileMenu } from '../../hooks/useMobileMenu'

/**
 * 移动端顶部导航栏
 * 仅在移动端（< 768px）显示
 */
function MobileNavBar() {
  const { isMobileMode, toggleMobileMenu } = useMobileMenu()

  // 非移动端不渲染
  if (!isMobileMode) {
    return null
  }

  return (
    <div
      style={{
        height: 48,
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* 左侧：Logo + 标题 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 18, fontWeight: 'bold', color: '#1890ff' }}>
          AI
        </span>
        <span style={{ fontSize: 14, color: '#333' }}>管理平台</span>
      </div>

      {/* 右侧：汉堡菜单按钮 */}
      <Button
        type="text"
        icon={<MenuOutlined style={{ fontSize: 18 }} />}
        onClick={toggleMobileMenu}
        aria-label="打开菜单"
      />
    </div>
  )
}

export default MobileNavBar
