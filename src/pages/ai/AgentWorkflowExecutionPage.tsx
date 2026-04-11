import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Button,
  Space,
  Tag,
  Card,
  Table,
  Progress,
  Collapse,
  Typography,
  Divider,
  Spin,
  message,
  Timeline,
  Badge,
  Empty,
} from 'antd'
import {
  ArrowLeftOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { definePageMeta } from '@/hooks'
import {
  getWorkflow,
  getWorkflowExecutions,
  getExecution,
  getActiveExecution,
  executeWorkflow,
  type AgentWorkflow,
  type AgentWorkflowExecution,
} from '@/api/agentWorkflow'

const { Text, Title } = Typography

definePageMeta({
  path: 'ai/workflow/execution',
  title: '执行监控',
  parent: 'ai/workflow/list',
  isMenu: false,
})

const STATUS_CONFIG: Record<
  string,
  { color: string; icon: React.ReactNode; label: string }
> = {
  RUNNING: {
    color: 'processing',
    icon: <ClockCircleOutlined />,
    label: '运行中',
  },
  COMPLETED: {
    color: 'success',
    icon: <CheckCircleOutlined />,
    label: '已完成',
  },
  FAILED: {
    color: 'error',
    icon: <CloseCircleOutlined />,
    label: '失败',
  },
}

const WORKFLOW_STATUS_COLORS: Record<string, string> = {
  DRAFT: 'blue',
  ACTIVE: 'green',
  PAUSED: 'orange',
}

const WORKFLOW_STATUS_TEXT: Record<string, string> = {
  DRAFT: '草稿',
  ACTIVE: '运行中',
  PAUSED: '已暂停',
}

function formatResult(result: string | undefined): Record<string, unknown> {
  if (!result) return {}
  try {
    return JSON.parse(result)
  } catch {
    return { raw: result }
  }
}

function ResultViewer({ result }: { result: string | undefined }) {
  const parsed = formatResult(result)
  return (
    <pre
      style={{
        background: '#f5f5f5',
        padding: 12,
        borderRadius: 4,
        fontSize: 12,
        overflow: 'auto',
        maxHeight: 400,
        fontFamily: 'monospace',
      }}
    >
      {JSON.stringify(parsed, null, 2)}
    </pre>
  )
}

export default function AgentWorkflowExecutionPage() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const workflowId = params.id ? Number(params.id) : null

  const [loading, setLoading] = useState(true)
  const [workflow, setWorkflow] = useState<AgentWorkflow | null>(null)
  const [executions, setExecutions] = useState<AgentWorkflowExecution[]>([])
  const [activeExecution, setActiveExecution] = useState<AgentWorkflowExecution | null>(null)
  const [selectedExecution, setSelectedExecution] = useState<AgentWorkflowExecution | null>(null)
  const [selectedExecutionDetail, setSelectedExecutionDetail] =
    useState<AgentWorkflowExecution | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [pollingInterval, setPollingInterval] = useState<number | null>(null)

  const fetchWorkflow = useCallback(async () => {
    if (!workflowId) return
    try {
      const res: any = await getWorkflow(workflowId)
      setWorkflow((res as any)?.workflow ?? res ?? null)
    } catch {
      message.error('加载工作流失败')
    }
  }, [workflowId])

  const fetchExecutions = useCallback(async () => {
    if (!workflowId) return
    try {
      const res: any = await getWorkflowExecutions(workflowId)
      const list: AgentWorkflowExecution[] = (res as any)?.executions ?? []
      setExecutions(list)
    } catch {
      // silent
    }
  }, [workflowId])

  const fetchActiveExecution = useCallback(async () => {
    if (!workflowId) return
    try {
      const res: any = await getActiveExecution(workflowId)
      const active: AgentWorkflowExecution | null = (res as any)?.execution ?? null
      setActiveExecution(active)
      // If there's an active execution and no selected one, auto-select it
      if (active && !selectedExecution) {
        setSelectedExecution(active)
        setSelectedExecutionDetail(active)
      }
    } catch {
      // silent
    }
  }, [workflowId, selectedExecution])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    await Promise.all([fetchWorkflow(), fetchExecutions(), fetchActiveExecution()])
    setLoading(false)
  }, [fetchWorkflow, fetchExecutions, fetchActiveExecution])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  // Poll active execution progress
  useEffect(() => {
    if (!activeExecution || activeExecution.status !== 'RUNNING') {
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }
      return
    }
    const interval = window.setInterval(async () => {
      try {
        const res: any = await getActiveExecution(workflowId!)
        const active: AgentWorkflowExecution | null = (res as any)?.execution ?? null
        if (active && active.status === 'RUNNING') {
          setActiveExecution(active)
          if (selectedExecution?.id === active.id) {
            setSelectedExecution(active)
            setSelectedExecutionDetail(active)
          }
        } else {
          // execution finished
          setActiveExecution(null)
          fetchExecutions()
        }
      } catch {
        // ignore
      }
    }, 3000)
    setPollingInterval(interval)
    return () => clearInterval(interval)
  }, [activeExecution, workflowId, selectedExecution, fetchExecutions])

  const handleSelectExecution = async (exec: AgentWorkflowExecution) => {
    setSelectedExecution(exec)
    setDetailLoading(true)
    try {
      const res: any = await getExecution(exec.id!)
      setSelectedExecutionDetail((res as any)?.execution ?? res ?? null)
    } catch {
      message.error('加载执行详情失败')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleReExecute = async () => {
    if (!workflowId) return
    setExecuting(true)
    try {
      const res: any = await executeWorkflow(workflowId)
      const exec: AgentWorkflowExecution = (res as any)?.execution ?? {}
      message.success('工作流已重新触发执行')
      setActiveExecution(exec)
      setSelectedExecution(exec)
      setSelectedExecutionDetail(exec)
      fetchExecutions()
    } catch {
      message.error('执行失败')
    } finally {
      setExecuting(false)
    }
  }

  const executionColumns: ColumnsType<AgentWorkflowExecution> = [
    {
      title: '#',
      dataIndex: 'id',
      key: 'id',
      width: 70,
      render: (id: number) => <Text code>#{id}</Text>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.RUNNING
        return (
          <Badge status={cfg.color as any} text={cfg.label} />
        )
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 120,
      render: (progress: number | undefined, record) =>
        record.status === 'RUNNING' ? (
          <Progress percent={progress ?? 0} size="small" />
        ) : (
          <span>{progress ?? 0}%</span>
        ),
    },
    {
      title: '开始时间',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 180,
      render: (v: string) => (v ? new Date(v).toLocaleString('zh-CN') : '-'),
    },
    {
      title: '结束时间',
      dataIndex: 'completedAt',
      key: 'completedAt',
      width: 180,
      render: (v: string) => (v ? new Date(v).toLocaleString('zh-CN') : '-'),
    },
    {
      title: '耗时',
      key: 'duration',
      width: 100,
      render: (_, record) => {
        if (!record.startedAt) return '-'
        const start = new Date(record.startedAt).getTime()
        const end = record.completedAt
          ? new Date(record.completedAt).getTime()
          : record.status === 'RUNNING'
            ? Date.now()
            : start
        const ms = end - start
        if (ms < 1000) return `${ms}ms`
        if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
        return `${(ms / 60000).toFixed(1)}m`
      },
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  return (
    <div style={{ overflow: 'auto' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/ai/workflow/list')}>
            返回列表
          </Button>
          <Title level={4} style={{ margin: 0 }}>
            {workflow?.name ?? '工作流执行监控'}
          </Title>
          {workflow?.status && (
            <Tag color={WORKFLOW_STATUS_COLORS[workflow.status]}>
              {WORKFLOW_STATUS_TEXT[workflow.status]}
            </Tag>
          )}
        </Space>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchAll}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<ThunderboltOutlined />}
            loading={executing}
            onClick={handleReExecute}
          >
            重新执行
          </Button>
        </Space>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        {/* Left: Execution List */}
        <div style={{ flex: '0 0 520px' }}>
          {/* Active Execution Banner */}
          {activeExecution && activeExecution.status === 'RUNNING' && (
            <Card
              size="small"
              style={{
                marginBottom: 16,
                background: '#e6f7ff',
                border: '1px solid #91d5ff',
              }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space>
                  <ClockCircleOutlined style={{ color: '#1890ff' }} />
                  <Text strong>执行中</Text>
                  <Tag>#{activeExecution.id}</Tag>
                </Space>
                <Progress
                  percent={activeExecution.progress ?? 0}
                  status="active"
                  size="small"
                />
              </Space>
            </Card>
          )}

          {/* Execution Table */}
          <Card
            title="执行历史"
            size="small"
            extra={<Tag>{executions.length} 次执行</Tag>}
          >
            <Table
              size="small"
              dataSource={executions}
              columns={executionColumns}
              rowKey="id"
              pagination={{ pageSize: 10, size: 'small' }}
              locale={{ emptyText: '暂无执行记录' }}
              rowSelection={{
                selectedRowKeys: selectedExecution ? [selectedExecution.id!] : [],
                onChange: (keys) => {
                  const exec = executions.find((e) => e.id === keys[0])
                  if (exec) handleSelectExecution(exec)
                },
              }}
              onRow={(record) => ({
                style: { cursor: 'pointer' },
                onClick: () => handleSelectExecution(record),
              })}
            />
          </Card>
        </div>

        {/* Right: Execution Detail */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {!selectedExecutionDetail ? (
            <Card>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="选择一条执行记录查看详情"
              />
            </Card>
          ) : (
            <Card
              title={
                <Space>
                  <Text strong>执行详情</Text>
                  <Tag>#{selectedExecutionDetail.id}</Tag>
                  <Badge
                    status={
                      STATUS_CONFIG[selectedExecutionDetail.status ?? 'RUNNING']
                        .color as any
                    }
                    text={
                      STATUS_CONFIG[selectedExecutionDetail.status ?? 'RUNNING'].label
                    }
                  />
                </Space>
              }
              loading={detailLoading}
              extra={
                selectedExecutionDetail.status === 'RUNNING' &&
                selectedExecutionDetail.progress !== undefined ? (
                  <Progress percent={selectedExecutionDetail.progress} size="small" style={{ width: 200 }} />
                ) : null
              }
            >
              {/* Basic Info */}
              <div style={{ marginBottom: 16 }}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div>
                    <Text type="secondary">开始时间：</Text>
                    <Text>
                      {selectedExecutionDetail.startedAt
                        ? new Date(selectedExecutionDetail.startedAt).toLocaleString(
                            'zh-CN'
                          )
                        : '-'}
                    </Text>
                  </div>
                  <div>
                    <Text type="secondary">结束时间：</Text>
                    <Text>
                      {selectedExecutionDetail.completedAt
                        ? new Date(selectedExecutionDetail.completedAt).toLocaleString(
                            'zh-CN'
                          )
                        : selectedExecutionDetail.status === 'RUNNING'
                          ? '进行中...'
                          : '-'}
                    </Text>
                  </div>
                  {selectedExecutionDetail.progress !== undefined && (
                    <div>
                      <Text type="secondary">进度：</Text>
                      <Text>{selectedExecutionDetail.progress}%</Text>
                    </div>
                  )}
                </Space>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              {/* Result */}
              <Collapse
                defaultActiveKey={['result']}
                items={[
                  {
                    key: 'result',
                    label: (
                      <Text strong>
                        <ExclamationCircleOutlined /> 执行结果
                      </Text>
                    ),
                    children: (
                      selectedExecutionDetail.result ? (
                        <ResultViewer result={selectedExecutionDetail.result} />
                      ) : (
                        <Text type="secondary">暂无结果</Text>
                      )
                    ),
                  },
                ]}
              />

              {/* Node Results (if result contains node-level data) */}
              {(() => {
                const parsed = formatResult(selectedExecutionDetail.result)
                if (!parsed || typeof parsed !== 'object') return null
                const nodeResults = (parsed as any).nodeResults
                if (!Array.isArray(nodeResults)) return null
                return (
                  <Collapse
                    style={{ marginTop: 12 }}
                    items={[
                      {
                        key: 'nodeResults',
                        label: <Text strong>节点执行结果</Text>,
                        children: (
                          <Timeline
                            items={nodeResults.map((nr: any, idx: number) => ({
                              color:
                                nr.status === 'SUCCESS'
                                  ? 'green'
                                  : nr.status === 'FAILED'
                                    ? 'red'
                                    : 'blue',
                              children: (
                                <div>
                                  <Space>
                                    <Tag>{nr.nodeName ?? `节点 ${idx + 1}`}</Tag>
                                    <Tag color={nr.status === 'SUCCESS' ? 'green' : nr.status === 'FAILED' ? 'red' : 'blue'}>
                                      {nr.status}
                                    </Tag>
                                  </Space>
                                  {nr.output && (
                                    <pre
                                      style={{
                                        fontSize: 11,
                                        background: '#f5f5f5',
                                        padding: 8,
                                        borderRadius: 4,
                                        marginTop: 4,
                                        maxHeight: 200,
                                        overflow: 'auto',
                                      }}
                                    >
                                      {typeof nr.output === 'string'
                                        ? nr.output
                                        : JSON.stringify(nr.output, null, 2)}
                                    </pre>
                                  )}
                                </div>
                              ),
                            }))}
                          />
                        ),
                      },
                    ]}
                  />
                )
              })()}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
