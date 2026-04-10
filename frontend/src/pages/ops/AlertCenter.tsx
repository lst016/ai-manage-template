import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Modal, Select, DatePicker, Statistic, Row, Col, message, Drawer, Descriptions, Typography } from 'antd'
import { ReloadOutlined, EyeOutlined, CheckOutlined, BellOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import AlertBadge, { AlertStatusBadge } from '../../components/observability/AlertBadge'
import {
  getAlertEvents,
  acknowledgeAlertEvent,
  resolveAlertEvent,
  silenceAlertEvent,
  getAlertStats,
  AlertEvent,
  AlertEventStatus,
  AlertSeverity,
  AlertStats
} from '../../api/alert'

const { Text } = Typography

export default function AlertCenter() {
  const [events, setEvents] = useState<AlertEvent[]>([])
  const [stats, setStats] = useState<AlertStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<AlertEvent | null>(null)
  const [filters, setFilters] = useState<{
    status?: AlertEventStatus
    severity?: AlertSeverity
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 20 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [eventsRes, statsRes] = await Promise.all([
        getAlertEvents(filters),
        getAlertStats()
      ])
      setEvents(eventsRes.items)
      setStats(statsRes)
    } catch (e) {
      message.error('获取告警事件失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleViewDetail = (record: AlertEvent) => {
    setSelectedEvent(record)
    setDetailVisible(true)
  }

  const handleAcknowledge = async (id: number) => {
    try {
      await acknowledgeAlertEvent(id)
      message.success('告警已确认')
      fetchData()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const handleResolve = async (id: number) => {
    try {
      await resolveAlertEvent(id)
      message.success('告警已解决')
      fetchData()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const handleSilence = async (id: number) => {
    try {
      const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      await silenceAlertEvent(id, until, '临时静默')
      message.success('告警已静默')
      fetchData()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const columns: ColumnsType<AlertEvent> = [
    {
      title: '告警标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title, record) => (
        <Space direction="vertical" size="small">
          <Text strong>{title}</Text>
          {record.metricKey && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              指标: {record.metricKey}
            </Text>
          )}
        </Space>
      )
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity: AlertSeverity) => <AlertBadge severity={severity} size="small" />
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: AlertEventStatus) => <AlertStatusBadge status={status} />
    },
    {
      title: '触发时间',
      dataIndex: 'triggeredAt',
      key: 'triggeredAt',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '确认人',
      dataIndex: 'acknowledgedBy',
      key: 'acknowledgedBy',
      width: 100,
      render: (name) => name || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'firing' && (
            <>
              <Button
                type="link"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => handleAcknowledge(record.id!)}
              >
                确认
              </Button>
              <Button
                type="link"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleResolve(record.id!)}
              >
                解决
              </Button>
            </>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="总告警数"
              value={stats?.total || 0}
              prefix={<BellOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="触发中"
              value={stats?.firing || 0}
              prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="已解决"
              value={stats?.resolved || 0}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="已确认"
              value={stats?.acknowledged || 0}
              prefix={<CheckOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="告警中心"
        extra={
          <Space>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: 120 }}
              onChange={(v) => setFilters({ ...filters, status: v, page: 1 })}
              options={[
                { value: 'firing', label: '触发中' },
                { value: 'resolved', label: '已解决' },
                { value: 'acknowledged', label: '已确认' },
                { value: 'suppressed', label: '已静默' }
              ]}
            />
            <Select
              placeholder="严重级别"
              allowClear
              style={{ width: 120 }}
              onChange={(v) => setFilters({ ...filters, severity: v, page: 1 })}
              options={[
                { value: 'critical', label: '严重' },
                { value: 'high', label: '高' },
                { value: 'medium', label: '中' },
                { value: 'low', label: '低' },
                { value: 'info', label: '信息' }
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={events}
          rowKey="id"
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total: stats?.total || 0,
            onChange: (page, pageSize) => setFilters({ ...filters, page, pageSize })
          }}
        />
      </Card>

      <Drawer
        title="告警详情"
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        width={600}
        extra={
          <Space>
            {selectedEvent?.status === 'firing' && (
              <>
                <Button onClick={() => handleAcknowledge(selectedEvent.id!)}>
                  确认
                </Button>
                <Button type="primary" onClick={() => handleResolve(selectedEvent.id!)}>
                  解决
                </Button>
              </>
            )}
          </Space>
        }
      >
        {selectedEvent && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="告警标题">{selectedEvent.title}</Descriptions.Item>
            <Descriptions.Item label="严重级别">
              <AlertBadge severity={selectedEvent.severity} />
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <AlertStatusBadge status={selectedEvent.status} />
            </Descriptions.Item>
            <Descriptions.Item label="指标键">{selectedEvent.metricKey || '-'}</Descriptions.Item>
            <Descriptions.Item label="当前值">{selectedEvent.currentValue || '-'}</Descriptions.Item>
            <Descriptions.Item label="阈值">{selectedEvent.threshold || '-'}</Descriptions.Item>
            <Descriptions.Item label="触发时间">
              {selectedEvent.triggeredAt ? new Date(selectedEvent.triggeredAt).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="解决时间">
              {selectedEvent.resolvedAt ? new Date(selectedEvent.resolvedAt).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="确认人">{selectedEvent.acknowledgedBy || '-'}</Descriptions.Item>
            <Descriptions.Item label="确认时间">
              {selectedEvent.acknowledgedAt ? new Date(selectedEvent.acknowledgedAt).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="描述">{selectedEvent.description || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  )
}
