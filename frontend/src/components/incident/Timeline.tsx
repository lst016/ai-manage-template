import React from 'react'
import { Timeline, Card, Tag, Typography, Space, Avatar, Tooltip } from 'antd'
import {
  ClockCircleOutlined,
  UserOutlined,
  MessageOutlined,
  SwapOutlined,
  LinkOutlined,
  EditOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import type { IncidentTimeline } from '../../api/incident'

const { Text } = Typography

interface TimelineItem {
  id?: number
  eventType: 'status_change' | 'assignment' | 'comment' | 'alert_linked' | 'custom'
  content: string
  userId?: number
  userName?: string
  metadata?: Record<string, any>
  createdAt?: string
}

interface TimelineProps {
  items: TimelineItem[]
  loading?: boolean
}

const eventTypeConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  status_change: {
    color: '#1890ff',
    icon: <SwapOutlined />,
    label: '状态变更'
  },
  assignment: {
    color: '#722ed1',
    icon: <UserOutlined />,
    label: '分配'
  },
  comment: {
    color: '#52c41a',
    icon: <MessageOutlined />,
    label: '评论'
  },
  alert_linked: {
    color: '#fa541c',
    icon: <LinkOutlined />,
    label: '关联告警'
  },
  custom: {
    color: '#8c8c8c',
    icon: <EditOutlined />,
    label: '更新'
  }
}

const statusColors: Record<string, string> = {
  triggered: 'red',
  investigating: 'orange',
  identified: 'blue',
  monitoring: 'cyan',
  resolved: 'green',
  closed: 'default'
}

export default function TimelineComponent({ items, loading }: TimelineProps) {
  const formatTime = (time?: string) => {
    if (!time) return ''
    const date = new Date(time)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (hours < 1) return '刚刚'
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return date.toLocaleString('zh-CN')
  }

  const renderContent = (item: TimelineItem) => {
    const config = eventTypeConfig[item.eventType] || eventTypeConfig.custom

    if (item.eventType === 'status_change' && item.metadata?.newStatus) {
      return (
        <Space direction="vertical" size="small">
          <Text>{item.content}</Text>
          <Tag color={statusColors[item.metadata.newStatus] || 'default'}>
            {item.metadata.newStatus}
          </Tag>
        </Space>
      )
    }

    return <Text>{item.content}</Text>
  }

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
          加载中...
        </div>
      </Card>
    )
  }

  if (!items.length) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
          暂无时间线记录
        </div>
      </Card>
    )
  }

  return (
    <Card title="事件时间线">
      <Timeline
        mode="left"
        items={items.map((item, index) => {
          const config = eventTypeConfig[item.eventType] || eventTypeConfig.custom
          return {
            key: item.id || index,
            color: config.color,
            dot: (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: config.color + '20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: config.color
                }}
              >
                {config.icon}
              </div>
            ),
            children: (
              <div style={{ paddingBottom: 16 }}>
                <Space split={<span style={{ color: '#d9d9d9' }}>|</span>}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {config.label}
                  </Text>
                  {item.userName && (
                    <Space size={4}>
                      <Avatar size="small" icon={<UserOutlined />} />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.userName}
                      </Text>
                    </Space>
                  )}
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    {formatTime(item.createdAt)}
                  </Text>
                </Space>
                <div style={{ marginTop: 8 }}>{renderContent(item)}</div>
              </div>
            )
          }
        })}
      />
    </Card>
  )
}
