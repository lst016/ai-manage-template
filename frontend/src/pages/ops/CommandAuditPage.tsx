import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Select, DatePicker, Statistic, Row, Col, message, Modal, Typography, Descriptions, Tabs } from 'antd'
import { ReloadOutlined, VideoCameraOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  getCommandAudits,
  getCommandAuditStats,
  getSessionRecording,
  CommandAudit,
  CommandAuditStats,
  RecordingSession
} from '../../api/commandAudit'

const { Text } = Typography
const { RangePicker } = DatePicker

const commandTypeColors: Record<string, string> = {
  sql: 'blue',
  shell: 'green',
  api: 'purple',
  config: 'orange'
}

const resultColors: Record<string, string> = {
  success: 'success',
  failure: 'error',
  partial: 'warning'
}

export default function CommandAuditPage() {
  const [data, setData] = useState<CommandAudit[]>([])
  const [stats, setStats] = useState<CommandAuditStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedAudit, setSelectedAudit] = useState<CommandAudit | null>(null)
  const [filters, setFilters] = useState<{
    commandType?: string
    result?: string
    startTime?: string
    endTime?: string
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 20 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [dataRes, statsRes] = await Promise.all([
        getCommandAudits(filters),
        getCommandAuditStats()
      ])
      setData(dataRes.items)
      setTotal(dataRes.total)
      setStats(statsRes)
    } catch (e) {
      message.error('获取审计日志失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleViewDetail = async (record: CommandAudit) => {
    setSelectedAudit(record)
    setDetailVisible(true)
  }

  const columns: ColumnsType<CommandAudit> = [
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
      render: (name, record) => (
        <Space direction="vertical" size="small">
          <Text>{name}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>ID: {record.userId}</Text>
        </Space>
      )
    },
    {
      title: '命令类型',
      dataIndex: 'commandType',
      key: 'commandType',
      width: 80,
      render: (type) => <Tag color={commandTypeColors[type] || 'default'}>{type}</Tag>
    },
    {
      title: '命令',
      dataIndex: 'command',
      key: 'command',
      ellipsis: true,
      render: (cmd) => (
        <Text code style={{ fontSize: 12 }}>{cmd}</Text>
      )
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      width: 80,
      render: (result) => (
        <Tag color={resultColors[result || ''] || 'default'}>
          {result === 'success' ? '成功' : result === 'failure' ? '失败' : '部分'}
        </Tag>
      )
    },
    {
      title: '执行时间',
      dataIndex: 'executionTime',
      key: 'executionTime',
      width: 80,
      render: (time) => time ? `${time}ms` : '-'
    },
    {
      title: 'IP地址',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 120
    },
    {
      title: '执行时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      )
    }
  ]

  const detailTabItems = [
    {
      key: 'detail',
      label: '命令详情',
      children: selectedAudit && (
        <Descriptions column={1} bordered>
          <Descriptions.Item label="命令">{selectedAudit.command}</Descriptions.Item>
          <Descriptions.Item label="命令类型">{selectedAudit.commandType}</Descriptions.Item>
          <Descriptions.Item label="执行结果">
            <Tag color={resultColors[selectedAudit.result || '']}>{selectedAudit.result}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="执行时间">{selectedAudit.executionTime}ms</Descriptions.Item>
          <Descriptions.Item label="用户">{selectedAudit.userName} (ID: {selectedAudit.userId})</Descriptions.Item>
          <Descriptions.Item label="会话ID">{selectedAudit.sessionId}</Descriptions.Item>
          <Descriptions.Item label="IP地址">{selectedAudit.ipAddress || '-'}</Descriptions.Item>
          <Descriptions.Item label="User Agent">{selectedAudit.userAgent || '-'}</Descriptions.Item>
          <Descriptions.Item label="资源">{selectedAudit.resource || '-'}</Descriptions.Item>
          <Descriptions.Item label="错误信息">{selectedAudit.errorMessage || '-'}</Descriptions.Item>
        </Descriptions>
      )
    },
    {
      key: 'recording',
      label: '会话录制',
      children: (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button icon={<VideoCameraOutlined />}>查看录制</Button>
          <Text type="secondary">会话录制功能需要后端支持屏幕录制</Text>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总命令数" value={stats?.totalCommands || 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="成功命令"
              value={stats?.successfulCommands || 0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="失败命令"
              value={stats?.failedCommands || 0}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="平均执行时间"
              value={stats?.averageExecutionTime || 0}
              suffix="ms"
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="命令审计"
        extra={
          <Space>
            <Select
              placeholder="命令类型"
              allowClear
              style={{ width: 100 }}
              onChange={(v) => setFilters({ ...filters, commandType: v, page: 1 })}
              options={Object.entries(commandTypeColors).map(([value, color]) => ({
                value,
                label: value.toUpperCase()
              }))}
            />
            <Select
              placeholder="结果"
              allowClear
              style={{ width: 80 }}
              onChange={(v) => setFilters({ ...filters, result: v, page: 1 })}
              options={[
                { value: 'success', label: '成功' },
                { value: 'failure', label: '失败' },
                { value: 'partial', label: '部分' }
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button icon={<DownloadOutlined />} onClick={() => window.open(`/api/audit/command/export?format=csv`)}>
              导出
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters({ ...filters, page, pageSize })
          }}
        />
      </Card>

      <Modal
        title="命令详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {selectedAudit && (
          <Tabs items={detailTabItems} />
        )}
      </Modal>
    </div>
  )
}
