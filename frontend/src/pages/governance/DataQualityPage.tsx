import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  List,
  message,
  Modal,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tabs,
  Typography,
} from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  PlusOutlined,
  PlayCircleOutlined,
  BarChartOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import {
  DataQualityRule,
  DataQualityResult,
  getAllQualityRules,
  createQualityRule,
  executeQualityCheck,
  executeBatchChecks,
  getQualityDashboard,
  getQualityResults,
} from '../../api/dataCatalog'

const { Title, Text } = Typography
const { TextArea } = Input
const { Option } = Select

export default function DataQualityPage() {
  const [rules, setRules] = useState<DataQualityRule[]>([])
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({})
  const [recentResults, setRecentResults] = useState<DataQualityResult[]>([])
  const [loading, setLoading] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [form] = Form.useForm()

  const loadData = async () => {
    setLoading(true)
    try {
      const [rulesRes, dashRes, resultsRes] = await Promise.all([
        getAllQualityRules(),
        getQualityDashboard(),
        getQualityResults(20),
      ])
      setRules(rulesRes.data || [])
      setDashboard(dashRes.data || {})
      setRecentResults(resultsRes.data || [])
    } catch {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreate = async (values: Record<string, unknown>) => {
    try {
      await createQualityRule(values as Partial<DataQualityRule>)
      message.success('规则创建成功')
      setCreateModalOpen(false)
      form.resetFields()
      loadData()
    } catch {
      message.error('创建失败')
    }
  }

  const handleExecuteRule = async (ruleId: number) => {
    setExecuting(true)
    try {
      await executeQualityCheck(ruleId)
      message.success('检查完成')
      loadData()
    } catch {
      message.error('执行失败')
    } finally {
      setExecuting(false)
    }
  }

  const handleExecuteAll = async () => {
    if (rules.length === 0) return
    setExecuting(true)
    try {
      await executeBatchChecks(rules.map((r) => r.id!))
      message.success('批量检查完成')
      loadData()
    } catch {
      message.error('批量执行失败')
    } finally {
      setExecuting(false)
    }
  }

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'PASS':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      case 'FAIL':
        return <CloseCircleOutlined style={{ color: '#cf1322' }} />
      case 'WARN':
        return <WarningOutlined style={{ color: '#faad14' }} />
      default:
        return null
    }
  }

  const getSeverityColor = (severity?: string) => {
    const colors: Record<string, string> = { P1: 'red', P2: 'orange', P3: 'blue' }
    return colors[severity || 'P2'] || 'default'
  }

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" style={{ marginBottom: 24 }}>
        <Title level={4}>数据质量</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <Button icon={<PlayCircleOutlined />} onClick={handleExecuteAll} loading={executing}>
            批量执行
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
            添加规则
          </Button>
        </Space>
      </Row>

      {/* Dashboard Stats */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总检查数"
              value={(dashboard.totalChecks as number) || 0}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="通过"
              value={(dashboard.passCount as number) || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="失败"
              value={(dashboard.failCount as number) || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均分"
              value={(dashboard.avgScore as number) || 0}
              suffix="分"
              precision={1}
            />
          </Card>
        </Col>
      </Row>

      <Tabs
        items={[
          {
            key: 'rules',
            label: <Badge count={rules.length}>质量规则</Badge>,
            children: (
              <Table
                loading={loading}
                dataSource={rules}
                rowKey="id"
                pagination={false}
                columns={[
                  {
                    title: '规则名称',
                    dataIndex: 'ruleName',
                    render: (name: string, record: DataQualityRule) => (
                      <Space direction="vertical" size={0}>
                        <Text strong>{name}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {record.ruleKey}
                        </Text>
                      </Space>
                    ),
                  },
                  {
                    title: '类型',
                    dataIndex: 'ruleType',
                    render: (t: string) => <Tag>{t}</Tag>,
                  },
                  {
                    title: '维度',
                    dataIndex: 'dimension',
                    render: (d?: string) => d || '-',
                  },
                  {
                    title: '严重级',
                    dataIndex: 'severity',
                    render: (s?: string) => (
                      <Tag color={getSeverityColor(s)}>{s || 'P2'}</Tag>
                    ),
                  },
                  {
                    title: '最新状态',
                    dataIndex: 'lastStatus',
                    render: (s?: string, record: DataQualityRule) => (
                      <Space>
                        {getStatusIcon(s)}
                        <Text>{s || '未检查'}</Text>
                        {record.lastScore && (
                          <Text type="secondary">({record.lastScore}分)</Text>
                        )}
                      </Space>
                    ),
                  },
                  {
                    title: '阈值',
                    render: (_: unknown, record: DataQualityRule) =>
                      record.thresholdMin != null || record.thresholdMax != null
                        ? `${record.thresholdMin ?? 0} - ${record.thresholdMax ?? 100}`
                        : '-',
                  },
                  {
                    title: '操作',
                    render: (_: unknown, record: DataQualityRule) => (
                      <Button
                        size="small"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleExecuteRule(record.id!)}
                        loading={executing}
                      >
                        执行
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'results',
            label: <Badge count={recentResults.length}>最近结果</Badge>,
            children: (
              <List
                loading={loading}
                dataSource={recentResults}
                renderItem={(result) => {
                  const rule = rules.find((r) => r.id === result.ruleId)
                  return (
                    <List.Item
                      extra={
                        <Progress
                          percent={result.score || 0}
                          size="small"
                          status={
                            result.status === 'PASS'
                              ? 'success'
                              : result.status === 'FAIL'
                              ? 'exception'
                              : 'active'
                          }
                          style={{ width: 100 }}
                        />
                      }
                    >
                      <List.Item.Meta
                        avatar={
                          <div style={{ fontSize: 24 }}>
                            {getStatusIcon(result.status)}
                          </div>
                        }
                        title={
                          <Space>
                            <Text strong>{rule?.ruleName || `规则${result.ruleId}`}</Text>
                            <Tag>{result.status}</Tag>
                          </Space>
                        }
                        description={
                          <div>
                            <Text type="secondary">
                              检查时间: {result.checkAt?.replace('T', ' ').slice(0, 19) || '-'}
                            </Text>
                            <br />
                            <Text type="secondary">
                              通过: {result.passCount || 0} / 失败: {result.failCount || 0} / 总计:{' '}
                              {result.totalCount || 0}
                            </Text>
                            {result.errorMessage && (
                              <>
                                <br />
                                <Text type="danger">{result.errorMessage}</Text>
                              </>
                            )}
                          </div>
                        }
                      />
                    </List.Item>
                  )
                }}
              />
            ),
          },
        ]}
      />

      <Modal
        title="添加质量规则"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="ruleKey" label="规则Key" rules={[{ required: true }]}>
            <Input placeholder="如: completeness_user_id" />
          </Form.Item>
          <Form.Item name="ruleName" label="规则名称" rules={[{ required: true }]}>
            <Input placeholder="如: 用户ID完整性检查" />
          </Form.Item>
          <Form.Item name="ruleType" label="规则类型" rules={[{ required: true }]}>
            <Select>
              <Option value="COMPLETENESS">完整性</Option>
              <Option value="UNIQUENESS">唯一性</Option>
              <Option value="VALIDITY">有效性</Option>
              <Option value="CONSISTENCY">一致性</Option>
              <Option value="TIMELINESS">时效性</Option>
            </Select>
          </Form.Item>
          <Form.Item name="dimension" label="质量维度">
            <Select>
              <Option value="ACCURACY">准确性</Option>
              <Option value="COMPLETENESS">完整性</Option>
              <Option value="CONSISTENCY">一致性</Option>
              <Option value="TIMELINESS">时效性</Option>
              <Option value="UNIQUENESS">唯一性</Option>
              <Option value="VALIDITY">有效性</Option>
            </Select>
          </Form.Item>
          <Form.Item name="checkQuery" label="检查SQL" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="SELECT COUNT(*) FROM table WHERE col IS NULL" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={2} />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="thresholdMin" label="最小阈值">
                <Input type="number" placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="thresholdMax" label="最大阈值">
                <Input type="number" placeholder="100" />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" htmlType="submit" block>
            创建规则
          </Button>
        </Form>
      </Modal>
    </div>
  )
}
