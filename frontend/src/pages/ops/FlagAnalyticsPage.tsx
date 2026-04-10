import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Row, Col, Statistic, Table, Button, Space, Typography, Spin, message, DatePicker, Empty, Alert } from 'antd'
import { ArrowLeftOutlined, ReloadOutlined, RiseOutlined, FallOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getFlagStats, getFeatureFlag, FlagMetrics, FeatureFlag } from '../../api/featureFlag'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

export default function FlagAnalyticsPage() {
  const { key } = useParams<{ key: string }>()
  const navigate = useNavigate()
  const [flag, setFlag] = useState<FeatureFlag | null>(null)
  const [stats, setStats] = useState<FlagMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    if (!key) return
    setLoading(true)
    try {
      const [flagRes, statsRes] = await Promise.all([
        getFeatureFlag(key),
        getFlagStats(key)
      ])
      setFlag(flagRes)
      setStats(statsRes)
    } catch (e) {
      message.error('获取统计数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [key])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    )
  }

  if (!flag || !stats) {
    return (
      <Card>
        <Empty description="开关不存在" />
      </Card>
    )
  }

  const exposureChartOption = {
    title: { text: '曝光趋势', left: 0 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['启用', '禁用'], right: 0 },
    grid: { left: 50, right: 20, top: 50, bottom: 30 },
    xAxis: {
      type: 'category',
      data: stats.timeSeries?.map((t) => new Date(t.timestamp).toLocaleTimeString('zh-CN')) || []
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '启用',
        type: 'line',
        data: stats.timeSeries?.map((t) => t.enabled) || [],
        smooth: true,
        lineStyle: { color: '#52c41a' },
        itemStyle: { color: '#52c41a' }
      },
      {
        name: '禁用',
        type: 'line',
        data: stats.timeSeries?.map((t) => t.disabled) || [],
        smooth: true,
        lineStyle: { color: '#8c8c8c' },
        itemStyle: { color: '#8c8c8c' }
      }
    ]
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/feature-flag')}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>{flag.name} - 统计分析</Title>
        </Space>
        <Button icon={<ReloadOutlined />} onClick={fetchData}>
          刷新
        </Button>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="总曝光次数"
              value={stats.totalExposure}
              prefix={<RiseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="启用次数"
              value={stats.enabledCount}
              valueStyle={{ color: '#52c41a' }}
              prefix={<RiseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="禁用次数"
              value={stats.disabledCount}
              valueStyle={{ color: '#8c8c8c' }}
              prefix={<FallOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="启用率"
              value={stats.totalExposure > 0 ? ((stats.enabledCount / stats.totalExposure) * 100).toFixed(2) : 0}
              suffix="%"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="曝光趋势" style={{ marginBottom: 16 }}>
        {stats.timeSeries?.length ? (
          <ReactECharts option={exposureChartOption} style={{ height: 300 }} />
        ) : (
          <Empty description="暂无趋势数据" />
        )}
      </Card>

      <Card title="各变体曝光">
        {stats.exposuresByVariant ? (
          <Row gutter={[16, 16]}>
            {Object.entries(stats.exposuresByVariant).map(([variant, count]) => (
              <Col xs={12} sm={6} key={variant}>
                <Card>
                  <Statistic title={variant} value={count} />
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="暂无变体数据" />
        )}
      </Card>
    </div>
  )
}
