import {useEffect, useMemo, useState} from 'react'
import {Button, Card, Col, Row, Space, Statistic, Table, Typography, message} from 'antd'
import {ArrowLeftOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import MetricChart from '@/components/observability/MetricChart'
import {getFeatureFlagExposures, getFeatureFlagStats} from '@/api/featureFlag'
import type {FlagExposureLog} from '@/api/featureFlag'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/feature-flags/analytics',
  title: 'A/B 分析',
  parent: 'ops/feature-flags',
  hidden: true,
})

export default function FlagAnalyticsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const flagKey = searchParams.get('flagKey') || ''
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getFeatureFlagStats>> | null>(null)
  const [logs, setLogs] = useState<FlagExposureLog[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchData = async () => {
    if (!flagKey) return
    setLoading(true)
    try {
      const [statsResponse, pageResponse] = await Promise.all([
        getFeatureFlagStats(flagKey),
        getFeatureFlagExposures(flagKey, {page, pageSize}),
      ])
      setStats(statsResponse)
      setLogs(pageResponse.items)
      setTotal(pageResponse.total)
    } catch {
      message.error('加载分析数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [flagKey, page, pageSize])

  const chartData = useMemo(() => [
    {label: 'Treatment', value: stats?.enabledExposures ?? 0},
    {label: 'Control', value: stats?.controlExposures ?? 0},
  ], [stats])

  const columns: ColumnsType<FlagExposureLog> = [
    {title: 'User ID', dataIndex: 'userId', key: 'userId', width: 140},
    {title: 'Session ID', dataIndex: 'sessionId', key: 'sessionId', width: 180},
    {title: '曝光值', dataIndex: 'exposureValue', key: 'exposureValue', width: 120},
    {title: 'Variant', dataIndex: 'variant', key: 'variant', width: 120},
    {title: '转化值', dataIndex: 'conversionValue', key: 'conversionValue', width: 140},
    {title: '曝光时间', dataIndex: 'exposureTime', key: 'exposureTime', width: 180, render: (value: string) => formatDateTime(value)},
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/ops/feature-flags/detail?flagKey=${encodeURIComponent(flagKey)}`)}>返回详情</Button>
        <Typography.Title level={3} style={{margin: 0}}>A/B 分析</Typography.Title>
        <Typography.Text type="secondary">{flagKey}</Typography.Text>
      </Space>

      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}><Card><Statistic title="总曝光" value={stats?.totalExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Treatment" value={stats?.enabledExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Control" value={stats?.controlExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="转化率" value={stats?.conversionRate ?? '-'} /></Card></Col>
      </Row>

      <Card title="实验分布" extra={<Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>}>
        <MetricChart title="实验分布" items={chartData} />
      </Card>

      <Card title="曝光日志">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={logs}
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (nextPage, nextPageSize) => {
              setPage(nextPage)
              setPageSize(nextPageSize)
            },
          }}
        />
      </Card>
    </Space>
  )
}
