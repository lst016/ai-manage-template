import {useEffect, useState} from 'react'
import {Button, Card, Col, Drawer, Input, Row, Space, Statistic, Switch, Table, message} from 'antd'
import {LogoutOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import {
  forceLogoutAllSessions,
  forceLogoutSession,
  getActiveUserSessions,
  getSessionStats,
  listSessions,
} from '@/api/session'
import type {UserSession} from '@/api/session'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/sessions',
  title: '会话管理',
  parent: 'ops',
  isMenu: true,
})

export default function SessionManagementPage() {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getSessionStats>> | null>(null)
  const [sessions, setSessions] = useState<UserSession[]>([])
  const [total, setTotal] = useState(0)
  const [selectedUserSessions, setSelectedUserSessions] = useState<UserSession[]>([])
  const [selectedUserName, setSelectedUserName] = useState('')
  const [filters, setFilters] = useState<{userId?: string; page: number; pageSize: number}>({page: 1, pageSize: 10})

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsResponse, page] = await Promise.all([
        getSessionStats(),
        listSessions({userId: filters.userId ? Number(filters.userId) : undefined, page: filters.page, pageSize: filters.pageSize}),
      ])
      setStats(statsResponse)
      setSessions(page.items)
      setTotal(page.total)
    } catch {
      message.error('加载会话列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters.userId, filters.page, filters.pageSize])

  const columns: ColumnsType<UserSession> = [
    {title: 'Session Key', dataIndex: 'sessionKey', key: 'sessionKey', width: 220},
    {title: '用户', dataIndex: 'userName', key: 'userName', width: 120},
    {title: '设备', key: 'device', width: 220, render: (_, record) => `${record.deviceType || '-'} / ${record.browser || '-'} / ${record.os || '-'}`},
    {title: '地址', key: 'location', render: (_, record) => `${record.clientIp || '-'} / ${record.location || '-'}`},
    {title: '登录时间', dataIndex: 'loginAt', key: 'loginAt', width: 180, render: (value: string) => formatDateTime(value)},
    {title: '最后活跃', dataIndex: 'lastActiveAt', key: 'lastActiveAt', width: 180, render: (value: string) => formatDateTime(value)},
    {title: '在线', dataIndex: 'isActive', key: 'isActive', width: 90, render: (value: boolean | undefined) => <Switch checked={value} disabled size="small" />},
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            onClick={async () => {
              const active = await getActiveUserSessions(record.userId)
              setSelectedUserSessions(active)
              setSelectedUserName(record.userName || String(record.userId))
            }}
          >
            活跃会话
          </Button>
          <Button
            type="link"
            size="small"
            icon={<LogoutOutlined />}
            onClick={async () => {
              await forceLogoutSession(record.sessionKey, 'Manual force logout')
              message.success('已强制登出该会话')
              fetchData()
            }}
          >
            登出
          </Button>
          <Button
            type="link"
            size="small"
            danger
            onClick={async () => {
              await forceLogoutAllSessions(record.userId)
              message.success('该用户的全部会话已登出')
              fetchData()
            }}
          >
            全部登出
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={8}><Card><Statistic title="活跃会话数" value={stats?.activeSessions ?? 0} /></Card></Col>
        <Col xs={12} lg={8}><Card><Statistic title="当前页在线会话" value={sessions.filter((item) => item.isActive).length} /></Card></Col>
        <Col xs={12} lg={8}><Card><Statistic title="当前页强制登出标记" value={sessions.filter((item) => item.forceLogout).length} /></Card></Col>
      </Row>

      <Card
        title="会话管理"
        extra={
          <Space>
            <Input placeholder="用户 ID" value={filters.userId} onChange={(event) => setFilters((prev) => ({...prev, userId: event.target.value, page: 1}))} style={{width: 140}} />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          </Space>
        }
      >
        <Table
          rowKey="sessionKey"
          columns={columns}
          dataSource={sessions}
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters((prev) => ({...prev, page, pageSize})),
          }}
        />
      </Card>

      <Drawer title={`${selectedUserName || '用户'} 的活跃会话`} width={560} open={selectedUserSessions.length > 0} onClose={() => setSelectedUserSessions([])}>
        <Table
          rowKey="sessionKey"
          pagination={false}
          columns={[
            {title: 'Session Key', dataIndex: 'sessionKey', key: 'sessionKey'},
            {title: '最后活跃', dataIndex: 'lastActiveAt', key: 'lastActiveAt', render: (value: string) => formatDateTime(value)},
            {title: '设备', key: 'device', render: (_: unknown, record: UserSession) => `${record.deviceType || '-'} / ${record.browser || '-'}`},
          ]}
          dataSource={selectedUserSessions}
        />
      </Drawer>
    </Space>
  )
}
