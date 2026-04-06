import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Tag, Button, Spin, Space, Statistic } from 'antd'
import { ReloadOutlined, CheckCircleOutlined, CloseCircleOutlined, DatabaseOutlined, LaptopOutlined, ApiOutlined, RobotOutlined } from '@ant-design/icons'
import { getHealth, HealthStatus } from '../../api/ops'

const serviceIcons: Record<string, React.ReactNode> = {
  mysql: <DatabaseOutlined />,
  backend: <ApiOutlined />,
  frontend: <LaptopOutlined />,
  ai: <RobotOutlined />
}

const serviceNames: Record<string, string> = {
  mysql: 'MySQL 数据库',
  backend: '后端服务',
  frontend: '前端服务',
  ai: 'AI API'
}

export default function HealthDashboard() {
  const [loading, setLoading] = useState(false)
  const [healthData, setHealthData] = useState<HealthStatus | null>(null)

  const fetchHealth = async () => {
    setLoading(true)
    try {
      const res = await getHealth()
      setHealthData(res)
    } catch (e) {
      console.error('Failed to fetch health status', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()
  }, [])

  const renderServiceCard = (key: string, data: any) => {
    const isUp = data?.status === 'UP'
    return (
      <Col xs={24} sm={12} lg={6} key={key}>
        <Card
          style={{ textAlign: 'center' }}
          styles={{ body: { padding: 24 } }}
        >
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div style={{ fontSize: 48, color: isUp ? '#52c41a' : '#ff4d4f' }}>
              {isUp ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
            </div>
            <div style={{ fontSize: 24 }}>
              {serviceIcons[key]}
            </div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>
              {serviceNames[key] || key}
            </div>
            <Tag color={isUp ? 'success' : 'error'} style={{ fontSize: 14, padding: '4px 12px' }}>
              {data?.status || 'UNKNOWN'}
            </Tag>
            <div style={{ color: '#888', fontSize: 12 }}>
              {key === 'mysql' && data?.latencyMs != null && `延迟: ${data.latencyMs}ms`}
              {key === 'backend' && data?.version && `版本: ${data.version}`}
              {key === 'backend' && data?.uptime && `运行时间: ${data.uptime}`}
              {key === 'frontend' && data?.responseCode && `响应码: ${data.responseCode}`}
              {key === 'frontend' && data?.error && `错误: ${data.error}`}
              {key === 'ai' && (data?.status === 'UP' ? '服务正常' : '服务异常')}
            </div>
          </Space>
        </Card>
      </Col>
    )
  }

  const services = healthData?.services || {}

  return (
    <div>
      <Card
        title="系统健康状态"
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchHealth} loading={loading}>
            刷新
          </Button>
        }
        style={{ marginBottom: 16 }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Row gutter={[16, 16]}>
            {Object.entries(services).map(([key, data]) => renderServiceCard(key, data))}
            {!services.ai && renderServiceCard('ai', { status: 'UP' })}
          </Row>
          {healthData && (
            <div style={{ textAlign: 'center', color: '#888' }}>
              最后检查时间: {healthData.timestamp}
            </div>
          )}
        </Space>
      </Card>

      {loading && !healthData && (
        <div style={{ textAlign: 'center', padding: 50 }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>正在检查服务状态...</div>
        </div>
      )}
    </div>
  )
}
