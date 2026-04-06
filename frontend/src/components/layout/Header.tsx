import React, { useState, useEffect } from 'react'
import { Layout as AntLayout, Space, Avatar, Dropdown, Button, Badge, List, Typography, Card } from 'antd'
import { UserOutlined, LogoutOutlined, BellOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { Link } from 'react-router-dom'
import { getNotificationList, SysNotification } from '../../api/ops'

const { Header: AntHeader } = AntLayout
const { Text } = Typography

const userMenuItems: MenuProps['items'] = [
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: '退出登录'
  }
]

function Header() {
  const navigate = useNavigate()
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
      console.log('logout')
    }
  }

  return (
    <AntHeader
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        borderBottom: '1px solid #f0f0f0'
      }}
    >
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
            <span>管理员</span>
          </Button>
        </Dropdown>
      </Space>
    </AntHeader>
  )
}

export default Header
