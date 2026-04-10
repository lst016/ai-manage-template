import { useEffect, useState } from 'react'
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  List,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Tag,
  Timeline,
  Typography,
} from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  CreateOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  RobotOutlined,
  SendOutlined,
} from '@ant-design/icons'
import {
  AiAgent,
  AiAgentExecution,
  agentStudioApi,
} from '../../api/agentStudio'
import { KnowledgeBase, ragKnowledgeApi } from '../../api/ragKnowledge'

const { Text, Title } = Typography
const { TextArea } = Input

// ==================== Constants ====================
const TOOL_OPTIONS = [
  { value: 'web_search', label: 'Web Search' },
  { value: 'calculator', label: 'Calculator' },
  { value: 'code_interpreter', label: 'Code Interpreter' },
  { value: 'file_reader', label: 'File Reader' },
]

// ==================== Helpers ====================
function formatDateTime(value?: string) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function parseJsonSafe<T>(jsonStr: string | undefined, fallback: T): T {
  if (!jsonStr) return fallback
  try {
    return JSON.parse(jsonStr) as T
  } catch {
    return fallback
  }
}

function getExecutionStatusMeta(status?: string) {
  switch (status) {
    case 'RUNNING':
      return { color: 'processing', label: '运行中', icon: <RobotOutlined /> }
    case 'SUCCESS':
      return { color: 'success', label: '成功', icon: <CheckCircleOutlined /> }
    case 'FAILED':
      return { color: 'error', label: '失败', icon: <CloseCircleOutlined /> }
    default:
      return { color: 'default', label: status ?? '未知', icon: null }
  }
}

// ==================== Types ====================
interface AgentFormValues {
  name: string
  description: string
  modelKey: string
  systemPrompt: string
  tools: string[]
  knowledgeBaseIds: number[]
  isActive: boolean
}

type DrawerMode = 'create' | 'edit' | null

// ==================== Component ====================
export default function AgentStudioPage() {
  const [agents, setAgents] = useState<AiAgent[]>([])
  const [selectedAgent, setSelectedAgent] = useState<AiAgent | null>(null)
  const [executions, setExecutions] = useState<AiAgentExecution[]>([])
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])

  const [loadingAgents, setLoadingAgents] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [loadingExecutions, setLoadingExecutions] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null)
  const [form] = Form.useForm<AgentFormValues>()

  // ==================== Data Loading ====================
  const loadAgents = async () => {
    setLoadingAgents(true)
    try {
      const result = await agentStudioApi.listAgents()
      // result is { code, data: [...] }
      setAgents(result.data ?? [])
    } catch (error) {
      console.error('加载 Agent 列表失败', error)
      message.error('加载 Agent 列表失败')
    } finally {
      setLoadingAgents(false)
    }
  }

  const loadKnowledgeBases = async () => {
    try {
      const result = await ragKnowledgeApi.listKb()
      setKnowledgeBases(result.data ?? [])
    } catch (error) {
      console.error('加载知识库列表失败', error)
    }
  }

  const loadAgentDetail = async (agent: AiAgent) => {
    setLoadingDetail(true)
    try {
      const result = await agentStudioApi.getAgent(agent.id!)
      setSelectedAgent(result.data ?? null)
    } catch (error) {
      console.error('加载 Agent 详情失败', error)
      message.error('加载详情失败')
    } finally {
      setLoadingDetail(false)
    }
  }

  const loadExecutions = async (agentId: number) => {
    setLoadingExecutions(true)
    try {
      const result = await agentStudioApi.getHistory(agentId, 20)
      setExecutions(result.data ?? [])
    } catch (error) {
      console.error('加载执行历史失败', error)
    } finally {
      setLoadingExecutions(false)
    }
  }

  useEffect(() => {
    void loadAgents()
    void loadKnowledgeBases()
  }, [])

  // Reload executions when selected agent changes
  useEffect(() => {
    if (selectedAgent?.id) {
      void loadExecutions(selectedAgent.id)
    }
  }, [selectedAgent?.id])

  // ==================== Actions ====================
  const handleSelectAgent = async (agent: AiAgent) => {
    setSelectedAgent(agent)
    await loadAgentDetail(agent)
  }

  const handleOpenCreate = () => {
    setDrawerMode('create')
    form.resetFields()
    setDrawerOpen(true)
  }

  const handleOpenEdit = () => {
    if (!selectedAgent) return
    setDrawerMode('edit')
    const tools = parseJsonSafe<string[]>(selectedAgent.tools, [])
    const kbIds = parseJsonSafe<number[]>(selectedAgent.knowledgeBaseIds, [])
    form.setFieldsValue({
      name: selectedAgent.name,
      description: selectedAgent.description,
      modelKey: selectedAgent.modelKey,
      systemPrompt: selectedAgent.systemPrompt,
      tools,
      knowledgeBaseIds: kbIds,
      isActive: selectedAgent.isActive,
    })
    setDrawerOpen(true)
  }

  const handleDrawerClose = () => {
    setDrawerOpen(false)
    setDrawerMode(null)
    form.resetFields()
  }

  const handleCreateOrUpdate = async () => {
    try {
      const values = await form.validateFields()
      const payload: Partial<AiAgent> = {
        ...values,
        tools: JSON.stringify(values.tools ?? []),
        knowledgeBaseIds: JSON.stringify(values.knowledgeBaseIds ?? []),
      }

      if (drawerMode === 'create') {
        await agentStudioApi.createAgent(payload)
        message.success('创建成功')
      } else if (drawerMode === 'edit' && selectedAgent?.id) {
        await agentStudioApi.updateAgent(selectedAgent.id, payload)
        message.success('更新成功')
      }

      handleDrawerClose()
      await loadAgents()
      // Refresh detail
      if (selectedAgent?.id) {
        await loadAgentDetail({ ...selectedAgent, ...payload } as AiAgent)
      }
    } catch (error) {
      console.error('保存失败', error)
      message.error('保存失败')
    }
  }

  const handleDelete = async (agent: AiAgent) => {
    if (!agent.id) return
    try {
      await agentStudioApi.deleteAgent(agent.id)
      message.success('删除成功')
      if (selectedAgent?.id === agent.id) {
        setSelectedAgent(null)
        setExecutions([])
      }
      await loadAgents()
    } catch (error) {
      console.error('删除失败', error)
      message.error('删除失败')
    }
  }

  const handleToggle = async (agent: AiAgent) => {
    if (!agent.id) return
    // Optimistic update: assume toggle succeeds
    const newIsActive = !agent.isActive
    setAgents((prev) =>
      prev.map((a) => (a.id === agent.id ? { ...a, isActive: newIsActive } : a))
    )
    if (selectedAgent?.id === agent.id) {
      setSelectedAgent((prev) => (prev ? { ...prev, isActive: newIsActive } : prev))
    }
    try {
      await agentStudioApi.toggleAgent(agent.id)
      message.success(newIsActive ? '已启用' : '已禁用')
    } catch (error) {
      // Rollback on failure
      setAgents((prev) =>
        prev.map((a) => (a.id === agent.id ? { ...a, isActive: !newIsActive } : a))
      )
      if (selectedAgent?.id === agent.id) {
        setSelectedAgent((prev) => (prev ? { ...prev, isActive: !newIsActive } : prev))
      }
      console.error('切换状态失败', error)
      message.error('切换状态失败')
    }
  }

  const handleExecute = async (messageText: string) => {
    if (!selectedAgent?.id || !messageText.trim()) return
    setExecuting(true)
    try {
      await agentStudioApi.executeAgent(selectedAgent.id, messageText.trim())
      message.success('执行请求已发送')
      // Reload executions
      await loadExecutions(selectedAgent.id)
    } catch (error) {
      console.error('执行失败', error)
      message.error('执行失败，请稍后重试')
    } finally {
      setExecuting(false)
    }
  }

  // ==================== Render ====================
  const agentListContent = (
    <List<AiAgent>
      loading={loadingAgents}
      dataSource={agents}
      locale={{ emptyText: '暂无 Agent，点击上方按钮创建' }}
      renderItem={(agent) => (
        <List.Item
          key={agent.id}
          style={{
            padding: '12px 16px',
            cursor: 'pointer',
            background: selectedAgent?.id === agent.id ? '#f0f5ff' : undefined,
            borderRadius: 8,
            marginBottom: 4,
          }}
          onClick={() => handleSelectAgent(agent)}
          actions={[
            <Tag key="active" color={agent.isActive ? 'green' : 'default'}>
              {agent.isActive ? '启用' : '禁用'}
            </Tag>,
          ]}
        >
          <List.Item.Meta
            avatar={
              <Avatar
                icon={<RobotOutlined />}
                style={{ background: agent.isActive ? '#1677ff' : '#d9d9d9' }}
              />
            }
            title={<Text strong>{agent.name}</Text>}
            description={
              <Text type="secondary" ellipsis style={{ maxWidth: 180, display: 'block' }}>
                {agent.description || '暂无描述'}
              </Text>
            }
          />
        </List.Item>
      )}
    />
  )

  const renderDetail = () => {
    if (!selectedAgent) {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="从左侧选择一个 Agent 查看详情"
          style={{ marginTop: 120 }}
        />
      )
    }

    const agent = selectedAgent
    const tools = parseJsonSafe<string[]>(agent.tools, [])
    const kbIds = parseJsonSafe<number[]>(agent.knowledgeBaseIds, [])
    const successRatePct = agent.successRate != null ? (Number(agent.successRate) * 100).toFixed(1) : '0.0'
    const avgDuration = agent.avgDurationMs != null ? (agent.avgDurationMs / 1000).toFixed(2) : '0.00'

    return (
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        {/* Header */}
        <Card
          size="small"
          title={
            <Space>
              <RobotOutlined />
              <Text strong style={{ fontSize: 16 }}>{agent.name}</Text>
            </Space>
          }
          extra={
            <Space>
              <Button size="small" icon={<EditOutlined />} onClick={handleOpenEdit}>
                编辑
              </Button>
              <Popconfirm
                title="确定删除此 Agent？"
                description="删除后不可恢复"
                onConfirm={() => handleDelete(agent)}
                okText="删除"
                cancelText="取消"
                okButtonProps={{ danger: true }}
              >
                <Button size="small" danger icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>
            </Space>
          }
        >
          <Text type="secondary">{agent.description || '暂无描述'}</Text>
        </Card>

        {/* Statistics */}
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="执行次数"
                value={agent.executionCount ?? 0}
                prefix={<SendOutlined />}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="成功率"
                value={successRatePct}
                suffix="%"
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: Number(successRatePct) > 80 ? '#3f8600' : '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="平均耗时"
                value={avgDuration}
                suffix="s"
                prefix={<RobotOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* Config Info */}
        <Card size="small" title="配置信息">
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Row>
              <Col span={4}><Text type="secondary">模型</Text></Col>
              <Col span={20}><Tag>{agent.modelKey || '-'}</Tag></Col>
            </Row>
            <Row>
              <Col span={4}><Text type="secondary">工具</Text></Col>
              <Col span={20}>
                <Space wrap>
                  {tools.length > 0
                    ? tools.map((t) => (
                        <Tag key={t}>{TOOL_OPTIONS.find((o) => o.value === t)?.label ?? t}</Tag>
                      ))
                    : <Text type="secondary">-</Text>}
                </Space>
              </Col>
            </Row>
            <Row>
              <Col span={4}><Text type="secondary">知识库</Text></Col>
              <Col span={20}>
                <Space wrap>
                  {kbIds.length > 0
                    ? kbIds.map((kbId) => {
                        const kb = knowledgeBases.find((k) => k.id === kbId)
                        return <Tag key={kbId}>{kb?.name ?? `ID: ${kbId}`}</Tag>
                      })
                    : <Text type="secondary">-</Text>}
                </Space>
              </Col>
            </Row>
            <Row>
              <Col span={4}><Text type="secondary">状态</Text></Col>
              <Col span={20}>
                <Tag color={agent.isActive ? 'green' : 'default'}>
                  {agent.isActive ? '启用' : '禁用'}
                </Tag>
              </Col>
            </Row>
            <Row>
              <Col span={4}><Text type="secondary">创建时间</Text></Col>
              <Col span={20}><Text type="secondary">{formatDateTime(agent.createdAt)}</Text></Col>
            </Row>
          </Space>
        </Card>

        {/* System Prompt */}
        <Card size="small" title="系统提示词">
          <TextArea
            value={agent.systemPrompt}
            readOnly
            rows={4}
            style={{ fontFamily: 'monospace', resize: 'none' }}
          />
        </Card>

        {/* Execute */}
        <Card size="small" title="执行对话">
          <AgentExecutor
            agentId={agent.id!}
            isActive={agent.isActive}
            executing={executing}
            onExecute={handleExecute}
          />
        </Card>

        {/* Execution History */}
        <Card size="small" title="执行历史" extra={
          <Button size="small" onClick={() => agent.id && void loadExecutions(agent.id)}>
            刷新
          </Button>
        }>
          {loadingExecutions ? (
            <Text type="secondary">加载中...</Text>
          ) : executions.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无执行记录" />
          ) : (
            <Timeline
              items={executions.map((exec) => {
                const statusMeta = getExecutionStatusMeta(exec.status)
                return {
                  key: exec.id,
                  color: statusMeta.color === 'success' ? 'green' : statusMeta.color === 'error' ? 'red' : 'blue',
                  children: (
                    <Space direction="vertical" size={4}>
                      <Space>
                        {statusMeta.icon}
                        <Tag color={statusMeta.color}>{statusMeta.label}</Tag>
                        {exec.durationMs != null && (
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {(exec.durationMs / 1000).toFixed(2)}s
                          </Text>
                        )}
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatDateTime(exec.createdAt)}
                        </Text>
                      </Space>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        输入: {exec.inputMessage?.slice(0, 80)}
                        {exec.inputMessage && exec.inputMessage.length > 80 ? '...' : ''}
                      </Text>
                      {exec.outputMessage && (
                        <Text style={{ fontSize: 12 }} ellipsis>
                          输出: {exec.outputMessage?.slice(0, 120)}
                          {exec.outputMessage.length > 120 ? '...' : ''}
                        </Text>
                      )}
                      {exec.errorMessage && (
                        <Text type="danger" style={{ fontSize: 12 }}>
                          错误: {exec.errorMessage}
                        </Text>
                      )}
                    </Space>
                  ),
                }
              })}
            />
          )}
        </Card>
      </Space>
    )
  }

  return (
    <div style={{ padding: 16, height: '100%' }}>
      <Row gutter={16} style={{ height: '100%' }}>
        {/* Left: Agent List */}
        <Col span={8} style={{ height: '100%' }}>
          <Card
            title={
              <Space>
                <RobotOutlined />
                <span>Agent 列表</span>
              </Space>
            }
            extra={
              <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleOpenCreate}>
                新建
              </Button>
            }
            style={{ height: '100%' }}
            bodyStyle={{ overflow: 'auto', maxHeight: 'calc(100vh - 180px)' }}
          >
            {agentListContent}
          </Card>
        </Col>

        {/* Right: Agent Detail */}
        <Col span={16} style={{ height: '100%' }}>
          <Card
            title={
              <Space>
                <RobotOutlined />
                <span>Agent 详情</span>
              </Space>
            }
            loading={loadingDetail && !!selectedAgent}
            style={{ height: '100%' }}
            bodyStyle={{ overflow: 'auto', maxHeight: 'calc(100vh - 180px)' }}
          >
            {renderDetail()}
          </Card>
        </Col>
      </Row>

      {/* Create / Edit Drawer */}
      <DrawerForm
        open={drawerOpen}
        mode={drawerMode}
        form={form}
        knowledgeBases={knowledgeBases}
        onClose={handleDrawerClose}
        onSubmit={handleCreateOrUpdate}
      />
    </div>
  )
}

// ==================== Sub-components ====================
interface DrawerFormProps {
  open: boolean
  mode: DrawerMode
  form: ReturnType<typeof Form.useForm>[0]
  knowledgeBases: KnowledgeBase[]
  onClose: () => void
  onSubmit: () => void
}

function DrawerForm({ open, mode, form, knowledgeBases, onClose, onSubmit }: DrawerFormProps) {
  return (
    <Modal
      title={
        <Space>
          {mode === 'create' ? <CreateOutlined /> : <EditOutlined />}
          <span>{mode === 'create' ? '创建 Agent' : '编辑 Agent'}</span>
        </Space>
      }
      open={open}
      onCancel={onClose}
      onOk={onSubmit}
      okText="保存"
      cancelText="取消"
      width={560}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          name="name"
          label="名称"
          rules={[{ required: true, message: '请输入 Agent 名称' }]}
        >
          <Input placeholder="例如：数据分析助手" />
        </Form.Item>

        <Form.Item name="description" label="描述">
          <Input placeholder="简要描述此 Agent 的用途" />
        </Form.Item>

        <Form.Item
          name="modelKey"
          label="模型 Key"
          rules={[{ required: true, message: '请输入模型 Key' }]}
        >
          <Input placeholder="例如：qwen3.5-27b / phi3-mini" />
        </Form.Item>

        <Form.Item name="systemPrompt" label="系统提示词">
          <TextArea rows={4} placeholder="定义 Agent 的角色和行为" />
        </Form.Item>

        <Form.Item name="tools" label="工具配置">
          <Select
            mode="multiple"
            placeholder="选择可用的工具"
            options={TOOL_OPTIONS}
            allowClear
          />
        </Form.Item>

        <Form.Item name="knowledgeBaseIds" label="关联知识库">
          <Select
            mode="multiple"
            placeholder="选择关联的知识库（可多选）"
            options={knowledgeBases.map((kb) => ({
              value: kb.id!,
              label: kb.name,
            }))}
            allowClear
          />
        </Form.Item>

        <Form.Item name="isActive" label="状态" initialValue={true}>
          <Select
            options={[
              { value: true, label: '启用' },
              { value: false, label: '禁用' },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

interface AgentExecutorProps {
  agentId: number
  isActive?: boolean
  executing: boolean
  onExecute: (message: string) => void
}

function AgentExecutor({ isActive, executing, onExecute }: AgentExecutorProps) {
  const [input, setInput] = useState('')

  const handleSend = () => {
    if (!input.trim()) return
    onExecute(input)
    setInput('')
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {isActive === false && (
        <Text type="danger">当前 Agent 已禁用，无法执行</Text>
      )}
      <TextArea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="输入消息与 Agent 对话..."
        rows={3}
        disabled={!isActive}
      />
      <Button
        type="primary"
        icon={<SendOutlined />}
        loading={executing}
        disabled={!isActive || !input.trim()}
        onClick={handleSend}
      >
        执行
      </Button>
    </Space>
  )
}
