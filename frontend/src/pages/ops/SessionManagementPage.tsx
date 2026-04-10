import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Select, Statistic, Row, Col, message, Modal, Popconfirm, Typography, Form, InputNumber, Switch, Descriptions } from 'antd'
import { ReloadOutlined, LogoutOutlined, StopOutlined, SettingOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  getSessions,
  forceLogoutSession,
  forceLogoutUser,
  batchForceLogout,
  getSessionMetrics,
  getSessionPolicy,
  updateSessionPolicy,
  UserSession,
  SessionMetrics,
  SessionPolicy,
  SessionStatus
} from '../../api/session'

const { Text } = Typography

const statusColors: Record<SessionStatus, string> = {
  active: 'success',
  expired: 'default',
  forced_logout: 'error',
  normal_logout: 'default'
}

const statusLabels: Record<SessionStatus, string> = {
  active: '活跃',
  expired: '已过期',
  forced_logout: '强制登出',
  normal_logout: '正常登出'
}

export default function SessionManagementPage() {
  const [sessions, setSessions] = useState<UserSession[]>([])
  const [metrics, setMetrics] = useState<SessionMetrics | null>(null)
  const [policy, setPolicy] = useState<SessionPolicy | null>(null)
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [policyVisible, setPolicyVisible] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
  const [filters, setFilters] = useState<{
    status?: SessionStatus
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 20 })
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [sessionsRes, metricsRes, policyRes] = await Promise.all([
        getSessions(filters),
        getSessionMetrics(),
        getSessionPolicy()
      ])
      setSessions(sessionsRes.items)
      setTotal(sessionsRes.total)
      setMetrics(metricsRes)
      setPolicy(policyRes)
    } catch (e) {
      message.error('获取会话列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleForceLogout = async (id: number) => {
    try {
      await forceLogoutSession(id)
      message.success('强制登出成功')
      fetchData()
    } catch (e) {
      message.error('强制登出失败')
    }
  }

  const handleBatchLogout = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要登出的会话')
      return
    }
    try {
      const res = await batchForceLogout(selectedRowKeys)
      message.success(`成功登出 ${res.logoutCount} 个会话`)
      setSelectedRowKeys([])
      fetchData()
    } catch (e) {
      message.error('批量登出失败')
    }
  }

  const handleSavePolicy = async () => {
    try {
      const values = await form.validateFields()
      await updateSessionPolicy(values)
      message.success('策略保存成功')
      setPolicyVisible(false)
      fetchData()
    } catch (e) {
      message.error('保存失败')
    }
  }

  const columns: ColumnsType<UserSession> = [
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
      render: (name, record) => (
        <Space direction="vertical" size="small">
          <Text strong>{name}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>ID: {record.userId}</Text>
        </Space>
      )
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: 'IP地址',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 120
    },
    {
      title: '登录时间',
      dataIndex: 'loginTime',
      key: 'loginTime',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '最后活跃',
      dataIndex: 'lastActiveTime',
      key: 'lastActiveTime',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: SessionStatus) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        record.status === 'active' && (
          <Popconfirm
            title="确定强制登出此会话？"
            onConfirm={() => handleForceLogout(record.id!)}
          >
            <Button type="link" danger size="small" icon={<LogoutOutlined />}>
              登出
            </Button>
          </Popconfirm>
        )
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总会话数" value={metrics?.totalSessions || 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="活跃会话"
              value={metrics?.activeSessions || 0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="峰值并发"
              value={metrics?.peakConcurrentSessions || 0}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="平均时长"
              value={`${Math.round((metrics?.averageDuration || 0) / 60)}`}
              suffix="分钟"
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="会话管理"
        extra={
          <Space>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: 100 }}
              onChange={(v) => setFilters({ ...filters, status: v, page: 1 })}
              options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
            />
            <Button icon={<SettingOutlined />} onClick={() => {
              form.setFieldsValue(policy)
              setPolicyVisible(true)
            }}>
              会话策略
            </Button>
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Popconfirm
              title={`确定要登出选中的 ${selectedRowKeys.length} 个会话吗？`}
              onConfirm={handleBatchLogout}
            >
              <Button danger icon={<LogoutOutlined />} disabled={selectedRowKeys.length === 0}>
                批量登出
              </Button>
            </Popconfirm>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={sessions}
          rowKey="id"
          loading={loading}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys as number[])
          }}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters({ ...filters, page, pageSize })
          }}
        />
      </Card>

      <Modal
        title="会话策略配置"
        open={policyVisible}
        onOk={handleSavePolicy}
        onCancel={() => setPolicyVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="maxSessionDuration"
            label="最大会话时长（分钟）"
            rules={[{ required: true, message: '请输入最大会话时长' }]}
          >
            <InputNumber min={1} max={1440} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="maxConcurrentSessions"
            label="最大并发会话数"
            rules={[{ required: true, message: '请输入最大并发会话数' }]}
          >
            <InputNumber min={1} max={10} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="idleTimeout"
            label="空闲超时（分钟）"
            rules={[{ required: true, message: '请输入空闲超时时间' }]}
          >
            <InputNumber min={1} max={120} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="requireReAuthForSensitive"
            label="敏感操作需要重新认证"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="allowRememberDevice"
            label="允许记住设备"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
