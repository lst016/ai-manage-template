import React, { useState, useEffect } from 'react'
import { Layout as AntLayout, Space, Avatar, Dropdown, Button, Badge, List, Typography, Card } from 'antd'
import { UserOutlined, LogoutOutlined, BellOutlined, MenuOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { useNavigate } from 'react-router-dom'
import { getNotificationList, SysNotification } from '../../api/ops'
import { useMobileMenu } from '../../hooks/useMobileMenu'

const { Header: AntHeader } = AntLayout
const { Text } = Typography

const userMenuItems: MenuProps['items'] = [
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: '退出登录'
  }
]

interface HeaderProps {
  /** 移动端菜单切换回调 */
  onMenuToggle?: () => void
}

function Header({ onMenuToggle }: HeaderProps) {
  const navigate = useNavigate()
  const { isMobileMode } = useMobileMenu()
  const [notifications, setNotifications] = useState<SysNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = async () => {
    try {
      const res = await getNotificationList()
      if (res.code === 0 && res.data) {
        setNotifications(res.data.slice(0, 5))
        setUnreadCount(res.data.filter((n: SysNotification) => n.isRead !== 1).length)
      }
    } catch (e) {
      console.error('Failed to fetch notifications', e)
    }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000) // 每30秒轮询
    return () => clearInterval(interval)
  }, [])

  const notificationContent = (
    <Card
      title="通知"
      extra={<Link to="/ops/notification">查看全部</Link>}
      style={{ width: 360 }}
      styles={{ body: { padding: 0 } }}
    >
      <List
        dataSource={notifications}
        locale={{ emptyText: '暂无通知' }}
        renderItem={(item: SysNotification) => (
          <List.Item style={{ padding: '12px 16px' }}>
            <List.Item.Meta
              title={
                <Text strong={item.isRead !== 1} style={{ fontSize: 13 }}>
                  {item.title}
                </Text>
              }
              description={
                <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
                  {item.content}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  )

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      // 退出登录逻辑
    }
  }

  const handleMenuToggle = () => {
    onMenuToggle?.()
  }

  return (
    <AntHeader
      style={{
        background: '#fff',
        padding: isMobileMode ? '0 12px' : '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isMobileMode ? 'space-between' : 'flex-end',
        borderBottom: '1px solid #f0f0f0',
      }}
    >
      {/* 移动端汉堡菜单按钮 */}
      {isMobileMode && (
        <Button
          type="text"
          icon={<MenuOutlined style={{ fontSize: 18 }} />}
          onClick={handleMenuToggle}
          aria-label="打开菜单"
        />
      )}

      <Space size={16}>
        <Dropdown
          dropdownRender={() => notificationContent}
          placement="bottomRight"
          trigger={['click']}
        >
          <Badge count={unreadCount} size="small" offset={[-2, 2]}>
            <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
          </Badge>
        </Dropdown>
        <Dropdown
          menu={{ items: userMenuItems, onClick: handleMenuClick }}
          placement="bottomRight"
        >
          <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar size="small" icon={<UserOutlined />} />
            {!isMobileMode && <span>管理员</span>}
          </Button>
        </Dropdown>
      </Space>
    </AntHeader>
  )
}

export default Header
