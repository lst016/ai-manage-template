import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Space,
  Tag,
  Drawer,
  List,
  Progress,
  Card,
  Statistic,
  Row,
  Col,
  Badge,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Select,
} from 'antd'
import {
  PlusOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import { definePageMeta } from '@/hooks'
import {
  listWorkflows,
  deleteWorkflow,
  activateWorkflow,
  pauseWorkflow,
  executeWorkflow,
  getWorkflowExecutions,
  getWorkflowStats,
  type AgentWorkflow,
  type AgentWorkflowExecution,
  type WorkflowStats,
} from '@/api/agentWorkflow'

definePageMeta({
  path: 'ai/workflow/list',
  title: 'AI Agent Workflow',
  parent: 'ai',
  isMenu: true,
})

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'blue',
  ACTIVE: 'green',
  PAUSED: 'orange',
}

const STATUS_TEXT: Record<string, string> = {
  DRAFT: '草稿',
  ACTIVE: '运行中',
  PAUSED: '已暂停',
}

const EXECUTION_STATUS_ICONS: Record<string, React.ReactNode> = {
  RUNNING: <ClockCircleOutlined style={{ color: '#1890ff' }} />,
  COMPLETED: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  FAILED: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
}

export default function AgentWorkflowListPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [workflows, setWorkflows] = useState<AgentWorkflow[]>([])
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [selectedWorkflow, setSelectedWorkflow] = useState<AgentWorkflow | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [executions, setExecutions] = useState<AgentWorkflowExecution[]>([])
  const [executionsLoading, setExecutionsLoading] = useState(false)
  const [stats, setStats] = useState<WorkflowStats | null>(null)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  // Create modal
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createForm] = Form.useForm()
  const [createSaving, setCreateSaving] = useState(false)

  const fetchWorkflows = useCallback(async () => {
    setLoading(true)
    try {
      const data = await listWorkflows(statusFilter ? { status: statusFilter } : undefined)
      setWorkflows(Array.isArray(data) ? data : [])
    } catch {
      message.error('加载工作流列表失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchWorkflows()
  }, [fetchWorkflows])

  const openDrawer = async (workflow: AgentWorkflow) => {
    setSelectedWorkflow(workflow)
    setDrawerOpen(true)
    setExecutionsLoading(true)
    try {
      const [execRes, statsRes] = await Promise.all([
        getWorkflowExecutions(workflow.id!).then((r: any) => (r as any)?.executions ?? []),
        getWorkflowStats(workflow.id!).then((r: any) => (r as any)?.stats ?? null),
      ])
      setExecutions(Array.isArray(execRes) ? execRes.slice(0, 5) : [])
      setStats(statsRes)
    } catch {
      message.error('加载执行记录失败')
    } finally {
      setExecutionsLoading(false)
    }
  }

  const handleActivate = async (workflow: AgentWorkflow) => {
    if (!workflow.id) return
    setActionLoading(workflow.id)
    try {
      await activateWorkflow(workflow.id)
      message.success('工作流已激活')
      fetchWorkflows()
    } catch {
      message.error('激活失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handlePause = async (workflow: AgentWorkflow) => {
    if (!workflow.id) return
    setActionLoading(workflow.id)
    try {
      await pauseWorkflow(workflow.id)
      message.success('工作流已暂停')
      fetchWorkflows()
    } catch {
      message.error('暂停失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleExecute = async (workflow: AgentWorkflow) => {
    if (!workflow.id) return
    setActionLoading(workflow.id)
    try {
      await executeWorkflow(workflow.id)
      message.success('工作流已触发执行')
      if (selectedWorkflow?.id === workflow.id) {
        const execRes = await getWorkflowExecutions(workflow.id).then((r: any) => (r as any)?.executions ?? [])
        setExecutions(Array.isArray(execRes) ? execRes.slice(0, 5) : [])
      }
    } catch {
      message.error('执行失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (workflow: AgentWorkflow) => {
    if (!workflow.id) return
    try {
      await deleteWorkflow(workflow.id)
      message.success('删除成功')
      fetchWorkflows()
    } catch {
      message.error('删除失败')
    }
  }

  const handleCreateWorkflow = async (values: { name: string; description?: string }) => {
    setCreateSaving(true)
    try {
      const payload = {
        name: values.name,
        description: values.description,
        status: 'DRAFT' as const,
        workflowConfig: JSON.stringify({ nodes: [], edges: [] }),
      }
      const res: any = await new Promise((resolve, reject) => {
        import('@/api/agentWorkflow').then((m) => {
          m.createWorkflow(payload).then(resolve).catch(reject)
        })
      })
      const id = res?.id
      message.success('创建成功')
      setCreateModalOpen(false)
      createForm.resetFields()
      if (id) {
        navigate(`/ai/workflow/builder/${id}`)
      } else {
        fetchWorkflows()
      }
    } catch {
      message.error('创建失败')
    } finally {
      setCreateSaving(false)
    }
  }

  return (
    <div style={{ padding: 0 }}>
      {/* Toolbar */}
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Space>
          <span style={{ fontSize: 14, color: 'rgba(0,0,0,0.65)' }}>状态筛选：</span>
          <Select
            allowClear
            placeholder="全部状态"
            style={{ width: 140 }}
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
            options={[
              { label: '全部', value: '' },
              { label: '草稿', value: 'DRAFT' },
              { label: '运行中', value: 'ACTIVE' },
              { label: '已暂停', value: 'PAUSED' },
            ].filter((o) => o.value !== '')}
          />
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          创建工作流
        </Button>
      </div>

      {/* Table */}
      <Card styles={{ body: { padding: 0 } }} size="small">
        <List
          loading={loading}
          dataSource={workflows}
          locale={{ emptyText: '暂无工作流' }}
          renderItem={(workflow) => (
            <List.Item
              key={workflow.id}
              actions={[
                <Button
                  key="edit"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/ai/workflow/builder/${workflow.id}`)}
                >
                  编辑
                </Button>,
                <Button
                  key="execute"
                  size="small"
                  icon={<ThunderboltOutlined />}
                  loading={actionLoading === workflow.id}
                  disabled={workflow.status !== 'ACTIVE'}
                  onClick={() => handleExecute(workflow)}
                >
                  执行
                </Button>,
                workflow.status === 'ACTIVE' ? (
                  <Button
                    key="pause"
                    size="small"
                    icon={<PauseCircleOutlined />}
                    loading={actionLoading === workflow.id}
                    onClick={() => handlePause(workflow)}
                  >
                    暂停
                  </Button>
                ) : (
                  <Button
                    key="activate"
                    size="small"
                    icon={<PlayCircleOutlined />}
                    loading={actionLoading === workflow.id}
                    onClick={() => handleActivate(workflow)}
                  >
                    激活
                  </Button>
                ),
                <Popconfirm
                  key="delete"
                  title="确定删除该工作流？"
                  onConfirm={() => handleDelete(workflow)}
                  okText="删除"
                  cancelText="取消"
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>,
              ]}
              style={{ padding: '12px 24px', cursor: 'pointer' }}
              onClick={() => openDrawer(workflow)}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <a
                      onClick={(e) => {
                        e?.stopPropagation()
                        navigate(`/ai/workflow/builder/${workflow.id}`)
                      }}
                    >
                      {workflow.name}
                    </a>
                    <Tag color={STATUS_COLORS[workflow.status ?? 'DRAFT']}>
                      {STATUS_TEXT[workflow.status ?? 'DRAFT']}
                    </Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={2}>
                    <span style={{ color: 'rgba(0,0,0,0.45)', fontSize: 12 }}>
                      {workflow.description || '暂无描述'}
                    </span>
                    <span style={{ color: 'rgba(0,0,0,0.35)', fontSize: 11 }}>
                      创建于 {workflow.createdAt ? new Date(workflow.createdAt).toLocaleString('zh-CN') : '-'}
                    </span>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      {/* Execution History Drawer */}
      <Drawer
        title="执行历史"
        placement="right"
        width={480}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          setSelectedWorkflow(null)
        }}
      >
        {selectedWorkflow && (
          <div>
            {/* Stats */}
            {stats && (
              <Row gutter={12} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Card size="small">
                    <Statistic
                      title="总执行次数"
                      value={stats.totalExecutions}
                      prefix={<ThunderboltOutlined />}
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size="small">
                    <Statistic
                      title="成功率"
                      value={stats.successRate ?? '0%'}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Card>
                </Col>
              </Row>
            )}

            {/* Execution List */}
            <List
              loading={executionsLoading}
              dataSource={executions}
              locale={{ emptyText: '暂无执行记录' }}
              renderItem={(exec) => (
                <List.Item
                  key={exec.id}
                  onClick={() => navigate(`/ai/workflow/execution/${selectedWorkflow.id}`)}
                  style={{ cursor: 'pointer' }}
                  extra={
                    <Badge
                      status={
                        exec.status === 'RUNNING'
                          ? 'processing'
                          : exec.status === 'COMPLETED'
                            ? 'success'
                            : 'error'
                      }
                      text={exec.status === 'RUNNING' ? '运行中' : exec.status === 'COMPLETED' ? '已完成' : '失败'}
                    />
                  }
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        {EXECUTION_STATUS_ICONS[exec.status ?? 'RUNNING']}
                        <span>
                          #{exec.id} · {exec.startedAt ? new Date(exec.startedAt).toLocaleString('zh-CN') : '-'}
                        </span>
                      </Space>
                    }
                    description={
                      exec.status === 'RUNNING' && exec.progress !== undefined ? (
                        <Progress percent={exec.progress} size="small" />
                      ) : null
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        )}
      </Drawer>

      {/* Create Modal */}
      <Modal
        title="创建工作流"
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false)
          createForm.resetFields()
        }}
        onOk={() => createForm.submit()}
        confirmLoading={createSaving}
        okText="创建"
        cancelText="取消"
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateWorkflow}
          initialValues={{ status: 'DRAFT' }}
        >
          <Form.Item
            name="name"
            label="工作流名称"
            rules={[{ required: true, message: '请输入工作流名称' }]}
          >
            <Input placeholder="请输入工作流名称" maxLength={200} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入工作流描述" rows={3} maxLength={500} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
