import {useEffect, useMemo, useState} from 'react'
import {Button, Card, Col, Row, Space, Statistic, Table, message} from 'antd'
import {DashboardOutlined, ReloadOutlined, WarningOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import MetricChart from '@/components/observability/MetricChart'
import AlertBadge, {AlertStatusBadge} from '@/components/observability/AlertBadge'
import {getDashboardSummary} from '@/api/observability'
import type {MetricChartItem} from '@/components/observability/MetricChart'
import type {AlertEvent} from '@/api/alert'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/observability',
  title: '可观测性仪表盘',
  parent: 'ops',
  isMenu: true,
  icon: <DashboardOutlined />,
})

export default function ObservabilityDashboard() {
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof getDashboardSummary>> | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await getDashboardSummary()
      setSummary(response)
    } catch {
      message.error('加载可观测性数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const statusChart = useMemo<MetricChartItem[]>(() => {
    if (!summary) return []
    return [
      {label: '触发中', value: summary.stats.firing},
      {label: '已确认', value: summary.stats.acknowledged},
      {label: '已解决', value: summary.stats.resolved},
    ]
  }, [summary])

  const severityChart = useMemo<MetricChartItem[]>(() => {
    if (!summary) return []
    const other = Math.max(summary.stats.total - summary.stats.critical - summary.stats.high, 0)
    return [
      {label: 'Critical', value: summary.stats.critical},
      {label: 'High', value: summary.stats.high},
      {label: 'Other', value: other},
    ]
  }, [summary])

  const metricTypeChart = useMemo<MetricChartItem[]>(() => {
    const counts = new Map<string, number>()
    for (const item of summary?.metrics ?? []) {
      const key = item.metricType || 'UNKNOWN'
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([label, value]) => ({label, value}))
  }, [summary])

  const metricStateChart = useMemo<MetricChartItem[]>(() => {
    if (!summary) return []
    return [
      {label: '已启用', value: summary.enabledMetricCount},
      {label: '未启用', value: Math.max(summary.metrics.length - summary.enabledMetricCount, 0)},
    ]
  }, [summary])

  const columns: ColumnsType<AlertEvent> = [
    {
      title: '告警名称',
      dataIndex: 'alertName',
      key: 'alertName',
      render: (_, record) => record.alertName || record.ruleName || record.eventKey || '-',
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 110,
      render: (severity: string) => <AlertBadge severity={severity} size="small" />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => <AlertStatusBadge status={status} size="small" />,
    },
    {
      title: '指标键',
      dataIndex: 'metricKey',
      key: 'metricKey',
      width: 180,
      ellipsis: true,
    },
    {
      title: '当前值 / 阈值',
      key: 'threshold',
      width: 160,
      render: (_, record) => `${record.currentValue ?? '-'} / ${record.thresholdValue ?? '-'}`,
    },
    {
      title: '触发时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (value: string) => formatDateTime(value),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Card
        title="可观测性仪表盘"
        extra={<Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>}
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} lg={6}>
            <Statistic title="指标总数" value={summary?.metrics.length ?? 0} prefix={<DashboardOutlined />} />
          </Col>
          <Col xs={12} lg={6}>
            <Statistic title="启用指标" value={summary?.enabledMetricCount ?? 0} />
          </Col>
          <Col xs={12} lg={6}>
            <Statistic title="启用规则" value={summary?.enabledRuleCount ?? 0} prefix={<WarningOutlined />} />
          </Col>
          <Col xs={12} lg={6}>
            <Statistic title="告警渠道" value={summary?.channelCount ?? 0} />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card title="告警状态分布"><MetricChart title="告警状态分布" items={statusChart} /></Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="告警级别分布"><MetricChart title="告警级别分布" items={severityChart} type="pie" /></Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="指标类型分布"><MetricChart title="指标类型分布" items={metricTypeChart} /></Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="指标启用状态"><MetricChart title="指标启用状态" items={metricStateChart} type="pie" /></Card>
        </Col>
      </Row>

      <Card title="最近告警事件">
        <Table rowKey="id" columns={columns} dataSource={summary?.recentEvents ?? []} loading={loading} pagination={false} />
      </Card>
    </Space>
  )
}
