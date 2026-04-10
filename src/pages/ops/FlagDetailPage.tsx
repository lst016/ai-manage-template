import {useEffect, useState} from 'react'
import {Button, Card, Col, Form, Input, Row, Space, Statistic, Typography, message} from 'antd'
import {ArrowLeftOutlined, BarChartOutlined} from '@ant-design/icons'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import TargetEditor from '@/components/feature-flag/TargetEditor'
import {
  addFeatureFlagTarget,
  evaluateFeatureFlag,
  getFeatureFlag,
  getFeatureFlagStats,
  getFeatureFlagTargets,
  deleteFeatureFlagTarget,
} from '@/api/featureFlag'
import type {FeatureFlagEvaluation, FlagTarget} from '@/api/featureFlag'

definePageMeta({
  path: 'ops/feature-flags/detail',
  title: '开关详情',
  parent: 'ops/feature-flags',
  hidden: true,
})

export default function FlagDetailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const flagKey = searchParams.get('flagKey') || ''
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [flag, setFlag] = useState<Awaited<ReturnType<typeof getFeatureFlag>> | null>(null)
  const [targets, setTargets] = useState<FlagTarget[]>([])
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getFeatureFlagStats>> | null>(null)
  const [evaluation, setEvaluation] = useState<FeatureFlagEvaluation | null>(null)
  const [evalForm] = Form.useForm<{userId?: string; sessionId?: string; ipAddress?: string}>()

  const fetchData = async () => {
    if (!flagKey) return
    setLoading(true)
    try {
      const [flagResponse, targetResponse, statsResponse] = await Promise.all([
        getFeatureFlag(flagKey),
        getFeatureFlagTargets(flagKey),
        getFeatureFlagStats(flagKey),
      ])
      setFlag(flagResponse)
      setTargets(targetResponse)
      setStats(statsResponse)
    } catch {
      message.error('加载 Flag 详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [flagKey])

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/ops/feature-flags')}>返回列表</Button>
        <Typography.Title level={3} style={{margin: 0}}>{flag?.flagName || flagKey || 'Flag 详情'}</Typography.Title>
        <Button icon={<BarChartOutlined />} onClick={() => navigate(`/ops/feature-flags/analytics?flagKey=${encodeURIComponent(flagKey)}`)}>分析页</Button>
      </Space>

      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}><Card><Statistic title="总曝光" value={stats?.totalExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Treatment" value={stats?.enabledExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Control" value={stats?.controlExposures ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="转化率" value={stats?.conversionRate ?? '-'} /></Card></Col>
      </Row>

      <Card loading={loading} title="基础信息">
        {flag ? (
          <Space direction="vertical" size={8} style={{width: '100%'}}>
            <div>Flag Key：{flag.flagKey}</div>
            <div>描述：{flag.description || '-'}</div>
            <div>类型：{flag.flagType}</div>
            <div>默认值：{flag.defaultValue}</div>
            <div>环境：{flag.environment}</div>
            <div>灰度比例：{flag.rolloutPercentage ?? 0}%</div>
            <div>标签：{flag.tags || '-'}</div>
            <div>元数据：{flag.metadata || '-'}</div>
          </Space>
        ) : null}
      </Card>

      <Card title="目标规则">
        <TargetEditor
          targets={targets}
          loading={loading}
          creating={creating}
          onCreate={async (target) => {
            setCreating(true)
            try {
              await addFeatureFlagTarget(flagKey, target)
              fetchData()
            } finally {
              setCreating(false)
            }
          }}
          onDelete={async (targetId) => {
            await deleteFeatureFlagTarget(targetId)
            fetchData()
          }}
        />
      </Card>

      <Card title="命中评估">
        <Form form={evalForm} layout="vertical" onFinish={async (values) => setEvaluation(await evaluateFeatureFlag(flagKey, values))}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="userId" label="User ID"><Input /></Form.Item>
            <Form.Item name="sessionId" label="Session ID"><Input /></Form.Item>
            <Form.Item name="ipAddress" label="IP Address"><Input /></Form.Item>
          </div>
          <Button type="primary" onClick={() => evalForm.submit()}>执行评估</Button>
        </Form>
        {evaluation ? (
          <Card size="small" style={{marginTop: 16}}>
            <div>用户：{evaluation.userId || 'anonymous'}</div>
            <div>结果：{evaluation.enabled ? '命中启用' : '未命中，走默认值'}</div>
          </Card>
        ) : null}
      </Card>
    </Space>
  )
}
