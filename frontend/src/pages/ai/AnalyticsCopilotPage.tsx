import { useEffect, useState } from 'react'
import {
  Alert,
  AutoComplete,
  Button,
  Card,
  Col,
  Empty,
  message,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  BulbOutlined,
  FileTextOutlined,
  LineChartOutlined,
  RobotOutlined,
  ThunderboltOutlined
} from '@ant-design/icons'
import { AiInsight, aiAnalyticsApi, parseInsightMetrics } from '../../api/aiAnalytics'

const { Paragraph, Text, Title } = Typography

const TABLE_OPTIONS = [
  { value: 'sys_user', label: 'sys_user' },
  { value: 'sys_audit_log', label: 'sys_audit_log' },
  { value: 'page_config', label: 'page_config' },
  { value: 'sys_workflow_trigger', label: 'sys_workflow_trigger' },
  { value: 'sys_notification_item', label: 'sys_notification_item' }
]

function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }

  return value.replace('T', ' ').slice(0, 19)
}

function getInsightMeta(insightType: string) {
  switch (insightType) {
    case 'anomaly':
      return { label: '异常', color: 'red', icon: <ThunderboltOutlined /> }
    case 'trend':
      return { label: '趋势', color: 'blue', icon: <LineChartOutlined /> }
    default:
      return { label: '洞察', color: 'gold', icon: <BulbOutlined /> }
  }
}

function buildReport(tableName: string, insights: AiInsight[]) {
  const lines = [
    `# ${tableName} AI 数据分析报告`,
    '',
    `生成时间: ${formatDateTime(new Date().toISOString())}`,
    `洞察总数: ${insights.length}`,
    `异常数量: ${insights.filter((item) => item.insightType === 'anomaly').length}`,
    `趋势数量: ${insights.filter((item) => item.insightType === 'trend').length}`,
    ''
  ]

  insights.forEach((insight, index) => {
    const meta = getInsightMeta(insight.insightType)
    const metrics = parseInsightMetrics(insight.metrics)
    const metricLines = Object.entries(metrics).map(([key, value]) => `- ${key}: ${String(value)}`)

    lines.push(`## ${index + 1}. ${insight.title}`)
    lines.push(`- 类型: ${meta.label}`)
    lines.push(`- 生成时间: ${formatDateTime(insight.createdAt)}`)
    if (metricLines.length > 0) {
      lines.push('- 关键指标:')
      lines.push(...metricLines)
    }
    lines.push('')
    lines.push(insight.content || '暂无分析内容')
    lines.push('')
  })

  return lines.join('\n')
}

export default function AnalyticsCopilotPage() {
  const [tableName, setTableName] = useState('sys_user')
  const [insights, setInsights] = useState<AiInsight[]>([])
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportContent, setReportContent] = useState('')

  const loadInsights = async (targetTableName: string) => {
    setLoading(true)
    try {
      const result = await aiAnalyticsApi.list({ tableName: targetTableName })
      setInsights(result.items)
    } catch (error) {
      console.error('加载 AI 洞察失败', error)
      message.error('加载分析结果失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadInsights(tableName)
  }, [tableName])

  const handleAnalyze = async () => {
    if (!tableName.trim()) {
      message.warning('请输入要分析的数据表名')
      return
    }

    setAnalyzing(true)
    try {
      await aiAnalyticsApi.generateInsight(tableName.trim())
      message.success('AI 分析完成，已生成最新洞察')
      await loadInsights(tableName.trim())
    } catch (error) {
      console.error('AI 分析失败', error)
      message.error('AI 分析失败，请稍后重试')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleGenerateReport = () => {
    if (insights.length === 0) {
      message.warning('当前没有可用于生成报告的洞察')
      return
    }

    setReportContent(buildReport(tableName, insights))
    setReportOpen(true)
  }

  const handleDownloadReport = () => {
    const blob = new Blob([reportContent], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tableName}-ai-report.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const anomalyCount = insights.filter((item) => item.insightType === 'anomaly').length
  const trendCount = insights.filter((item) => item.insightType === 'trend').length
  const insightCount = insights.filter(
    (item) => item.insightType !== 'anomaly' && item.insightType !== 'trend'
  ).length
  const latestInsightTime = insights[0]?.createdAt

  const columns: ColumnsType<AiInsight> = [
    {
      title: '洞察标题',
      dataIndex: 'title',
      key: 'title',
      render: (_value, record) => (
        <Space direction="vertical" size={2}>
          <Text strong>{record.title}</Text>
          <Text type="secondary">{record.tableName}</Text>
        </Space>
      )
    },
    {
      title: '类型',
      dataIndex: 'insightType',
      key: 'insightType',
      width: 120,
      render: (value: string) => {
        const meta = getInsightMeta(value)
        return <Tag color={meta.color}>{meta.label}</Tag>
      }
    },
    {
      title: '核心内容',
      dataIndex: 'content',
      key: 'content',
      render: (value: string) => (
        <Paragraph ellipsis={{ rows: 2, expandable: false }} style={{ marginBottom: 0 }}>
          {value}
        </Paragraph>
      )
    },
    {
      title: '生成时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (value: string) => formatDateTime(value)
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Alert
          type="info"
          showIcon
          message="AI 分析助手会针对指定数据表生成异常、趋势和综合洞察，并支持一键导出 Markdown 报告。"
        />

        <Card
          title={
            <Space>
              <RobotOutlined />
              <span>AI 分析助手</span>
            </Space>
          }
          extra={
            <Space wrap>
              <AutoComplete
                style={{ width: 260 }}
                value={tableName}
                options={TABLE_OPTIONS}
                onChange={setTableName}
                placeholder="输入或选择数据表名"
              />
              <Button onClick={() => void loadInsights(tableName)} loading={loading}>
                刷新历史
              </Button>
              <Button type="primary" onClick={handleAnalyze} loading={analyzing}>
                立即分析
              </Button>
              <Button icon={<FileTextOutlined />} onClick={handleGenerateReport}>
                一键生成报告
              </Button>
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="异常洞察" value={anomalyCount} prefix={<ThunderboltOutlined />} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="趋势洞察" value={trendCount} prefix={<LineChartOutlined />} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="综合洞察" value={insightCount} prefix={<BulbOutlined />} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic
                  title="最近分析时间"
                  value={latestInsightTime ? formatDateTime(latestInsightTime) : '暂无'}
                />
              </Card>
            </Col>
          </Row>
        </Card>

        <Card title="数据洞察卡片" loading={loading}>
          {insights.length === 0 ? (
            <Empty description="当前数据表暂无分析结果，先执行一次 AI 分析" />
          ) : (
            <Row gutter={[16, 16]}>
              {insights.slice(0, 6).map((insight) => {
                const meta = getInsightMeta(insight.insightType)
                const metrics = parseInsightMetrics(insight.metrics)

                return (
                  <Col xs={24} md={12} xl={8} key={insight.id}>
                    <Card
                      size="small"
                      title={
                        <Space size={8}>
                          {meta.icon}
                          <span>{insight.title}</span>
                        </Space>
                      }
                      extra={<Tag color={meta.color}>{meta.label}</Tag>}
                      style={{ height: '100%' }}
                    >
                      <Paragraph ellipsis={{ rows: 4, expandable: true }}>
                        {insight.content}
                      </Paragraph>
                      <Space wrap style={{ marginBottom: 12 }}>
                        {Object.entries(metrics)
                          .slice(0, 4)
                          .map(([key, value]) => (
                            <Tag key={key}>{`${key}: ${String(value)}`}</Tag>
                          ))}
                      </Space>
                      <Text type="secondary">{formatDateTime(insight.createdAt)}</Text>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          )}
        </Card>

        <Card title="分析结果历史" loading={loading}>
          <Table rowKey="id" dataSource={insights} columns={columns} pagination={{ pageSize: 6 }} />
        </Card>
      </Space>

      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>{`${tableName} AI 分析报告`}</span>
          </Space>
        }
        open={reportOpen}
        width={920}
        onCancel={() => setReportOpen(false)}
        footer={[
          <Button key="close" onClick={() => setReportOpen(false)}>
            关闭
          </Button>,
          <Button key="download" type="primary" onClick={handleDownloadReport}>
            下载 Markdown
          </Button>
        ]}
      >
        <div
          style={{
            maxHeight: 520,
            overflow: 'auto',
            padding: 16,
            borderRadius: 8,
            background: '#fafafa'
          }}
        >
          <Title level={5}>报告预览</Title>
          <Paragraph
            style={{
              marginBottom: 0,
              whiteSpace: 'pre-wrap',
              fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace'
            }}
          >
            {reportContent}
          </Paragraph>
        </div>
      </Modal>
    </div>
  )
}
