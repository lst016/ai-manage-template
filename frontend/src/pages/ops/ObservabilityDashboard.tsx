import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Space, Button, Spin, Typography } from 'antd'
import { ReloadOutlined, BellOutlined, CheckCircleOutlined, WarningOutlined, DashboardOutlined } from '@ant-design/icons'
import MetricChart from '../../components/observability/MetricChart'
import AlertBadge from '../../components/observability/AlertBadge'
import { getDashboardSummary, getMetricTimeSeries, MetricTimeSeries, DashboardSummary, AlertEvent } from '../../api/observability'

const { Title, Text } = Typography

export default function ObservabilityDashboard() {
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [metricData, setMetricData] = useState<Record<string, MetricTimeSeries>>({})
  const [metricKeys] = useState([
    { key: 'system.cpu.usage', name: 'CPU 使用率', unit: '%', color: '#1890ff' },
    { key: 'system.memory.usage', name: '内存使用率', unit: '%', color: '#52c41a' },
    { key: 'system.disk.usage', name: '磁盘使用率', unit: '%', color: '#faad14' },
    { key: 'api.request.count', name: 'API 请求量', unit: '次', color: '#722ed1' }
  ])

  const fetchSummary = async () => {
    setLoading(true)
    try {
      const data = await getDashboardSummary()
      setSummary(data)
    } catch (e) {
      console.error('Failed to fetch dashboard summary', e)
    } finally {
      setLoading(false)
    }
  }

  const fetchMetrics = async () => {
    for (const metric of metricKeys) {
      try {
        const data = await getMetricTimeSeries(metric.key)
        setMetricData((prev) => ({ ...prev, [metric.key]: data }))
      } catch (e) {
        console.error(`Failed to fetch metric ${metric.key}`, e)
      }
    }
  }

  useEffect(() => {
    fetchSummary()
    fetchMetrics()
  }, [])

  const recentAlertColumns = [
    { title: '告警标题', dataIndex: 'title', key: 'title', ellipsis: true },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity: string) => <AlertBadge severity={severity as any} size="small" />
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <AlertBadge status={status as any} size="small" />
    },
    { title: '触发时间', dataIndex: 'triggeredAt', key: 'triggeredAt', width: 180 }
  ]

  if (loading && !summary) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    )
  }

  return (
    <div>
      <Card
        title={
          <Space>
            <DashboardOutlined />
            可观测性仪表盘
          </Space>
        }
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchSummary}>
            刷新
          </Button>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Statistic
              title="总指标数"
              value={summary?.totalMetrics || 0}
              prefix={<DashboardOutlined style={{ color: '#1890ff' }} />}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="活跃告警"
              value={summary?.activeAlerts || 0}
              prefix={<BellOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: summary?.activeAlerts ? '#ff4d4f' : '#52c41a' }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="健康服务"
              value={summary?.healthyServices || 0}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="异常服务"
              value={summary?.unhealthyServices || 0}
              prefix={<WarningOutlined style={{ color: '#fa541c' }} />}
              valueStyle={{ color: summary?.unhealthyServices ? '#fa541c' : '#52c41a' }}
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {metricKeys.map((metric) => (
          <Col xs={24} lg={12} key={metric.key}>
            <MetricChart
              title={metric.name}
              metricKey={metric.key}
              data={metricData[metric.key]}
              unit={metric.unit}
              color={metric.color}
              height={280}
            />
          </Col>
        ))}
      </Row>

      <Card title="最近告警">
        <Table
          columns={recentAlertColumns}
          dataSource={summary?.recentAlerts || []}
          rowKey="id"
          size="small"
          pagination={{ pageSize: 5, showSizeChanger: false }}
        />
      </Card>
    </div>
  )
}
