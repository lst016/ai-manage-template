import { useEffect, useState, useCallback } from 'react'
import {
  Button,
  Card,
  Col,
  Divider,
  Drawer,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  Tabs,
  List,
  Badge,
  Tooltip,
} from 'antd'
import {
  PlusOutlined,
  SaveOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  NodeIndexOutlined,
  BranchesOutlined,
  SendOutlined,
  RobotOutlined,
  MessageOutlined,
  AimOutlined,
  FlagOutlined,
  StopOutlined,
  BorderOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import {
  ChatbotFlow,
  ChatbotNode,
  ChatbotEdge,
  ChatbotIntent,
  ChatbotEntity,
  getAllFlows,
  getFlowById,
  createFlow,
  updateFlow,
  deleteFlow,
  getFlowGraph,
  addNode,
  updateNode,
  deleteNode,
  addEdge,
  deleteEdge,
  getIntents,
  createIntent,
  getEntities,
  createEntity,
  executeDialogue,
  ChatbotExecuteResponse,
} from '../../api/chatbotBuilder'

const { Title, Text } = Typography
const { TextArea } = Input
const { Option } = Select

const NODE_TYPES = [
  { type: 'WELCOME', label: '欢迎节点', color: '#52c41a', icon: <MessageOutlined /> },
  { type: 'INTENT', label: '意图识别', color: '#1890ff', icon: <AimOutlined /> },
  { type: 'RICH_RESPONSE', label: '富文本回复', color: '#722ed1', icon: <SendOutlined /> },
  { type: 'CONDITION', label: '条件判断', color: '#fa8c16', icon: <BranchesOutlined /> },
  { type: 'BRANCH', label: '分支选择', color: '#eb2f96', icon: <NodeIndexOutlined /> },
  { type: 'ACTION', label: '执行动作', color: '#13c2c2', icon: <ThunderboltOutlined /> },
  { type: 'END', label: '结束节点', color: '#cf1322', icon: <StopOutlined /> },
]

// ==================== Flow List View ====================
function FlowListPage({
  onSelectFlow,
}: {
  onSelectFlow: (flow: ChatbotFlow) => void
}) {
  const [flows, setFlows] = useState<ChatbotFlow[]>([])
  const [loading, setLoading] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [form] = Form.useForm()

  const loadFlows = async () => {
    setLoading(true)
    try {
      const res = await getAllFlows()
      setFlows(res.data || [])
    } catch {
      message.error('加载流程列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFlows()
  }, [])

  const handleCreate = async (values: { name: string; description: string; flowKey: string }) => {
    try {
      const res = await createFlow({ ...values, status: 'DRAFT' })
      if (res.data?.id) {
        message.success('创建成功')
        setCreateModalOpen(false)
        form.resetFields()
        loadFlows()
        onSelectFlow(res.data)
      }
    } catch {
      message.error('创建失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteFlow(id)
      message.success('删除成功')
      loadFlows()
    } catch {
      message.error('删除失败')
    }
  }

  const getStatusTag = (status?: string) => {
    switch (status) {
      case 'DRAFT':
        return <Tag color="default">草稿</Tag>
      case 'PUBLISHED':
        return <Tag color="success">已发布</Tag>
      case 'ARCHIVED':
        return <Tag color="warning">已归档</Tag>
      default:
        return <Tag>{status}</Tag>
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" style={{ marginBottom: 24 }}>
        <Title level={4}>对话机器人</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
          新建流程
        </Button>
      </Row>

      <List
        loading={loading}
        dataSource={flows}
        renderItem={(flow) => (
          <List.Item
            actions={[
              <Button key="edit" type="link" onClick={() => onSelectFlow(flow)}>
                编辑
              </Button>,
              <Button
                key="publish"
                type="link"
                onClick={async () => {
                  await updateFlow(flow.id!, { status: 'PUBLISHED' })
                  message.success('已发布')
                  loadFlows()
                }}
              >
                发布
              </Button>,
              <Popconfirm key="delete" title="确认删除？" onConfirm={() => handleDelete(flow.id!)}>
                <Button type="link" danger>
                  删除
                </Button>
              </Popconfirm>,
            ]}
          >
            <List.Item.Meta
              avatar={<RobotOutlined style={{ fontSize: 32, color: '#1890ff' }} />}
              title={
                <Space>
                  {flow.name}
                  {getStatusTag(flow.status)}
                </Space>
              }
              description={
                <div>
                  <Text type="secondary">Key: {flow.flowKey}</Text>
                  <br />
                  <Text type="secondary">{flow.description || '暂无描述'}</Text>
                  <br />
                  <Space style={{ marginTop: 4 }}>
                    <Text type="secondary">执行: {flow.executionCount || 0}次</Text>
                    <Text type="secondary">成功率: {flow.successRate || 0}%</Text>
                  </Space>
                </div>
              }
            />
          </List.Item>
        )}
      />

      <Modal title="新建对话流程" open={createModalOpen} onCancel={() => setCreateModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="流程名称" rules={[{ required: true }]}>
            <Input placeholder="如: 客服助手" />
          </Form.Item>
          <Form.Item name="flowKey" label="流程标识" rules={[{ required: true }]}>
            <Input placeholder="如: customer-service-bot" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="流程描述..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            创建
          </Button>
        </Form>
      </Modal>
    </div>
  )
}

// ==================== Flow Editor ====================
function FlowEditor({ flow, onBack }: { flow: ChatbotFlow; onBack: () => void }) {
  const [nodes, setNodes] = useState<ChatbotNode[]>([])
  const [edges, setEdges] = useState<ChatbotEdge[]>([])
  const [intents, setIntents] = useState<ChatbotIntent[]>([])
  const [entities, setEntities] = useState<ChatbotEntity[]>([])
  const [selectedNode, setSelectedNode] = useState<ChatbotNode | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('nodes')
  const [loading, setLoading] = useState(false)
  const [nodeForm] = Form.useForm()
  const [intentForm] = Form.useForm()
  const [entityForm] = Form.useForm()

  const loadGraph = useCallback(async () => {
    if (!flow.id) return
    setLoading(true)
    try {
      const [graphRes, intentsRes, entitiesRes] = await Promise.all([
        getFlowGraph(flow.id),
        getIntents(flow.id),
        getEntities(flow.id),
      ])
      setNodes(graphRes.data?.nodes || [])
      setEdges(graphRes.data?.edges || [])
      setIntents(intentsRes.data || [])
      setEntities(entitiesRes.data || [])
    } catch {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }, [flow.id])

  useEffect(() => {
    loadGraph()
  }, [loadGraph])

  const handleAddNode = async (values: { nodeKey: string; nodeType: string }) => {
    if (!flow.id) return
    try {
      await addNode(flow.id, {
        ...values,
        positionX: 100 + nodes.length * 50,
        positionY: 100,
        config: JSON.stringify({ text: '请输入回复内容' }),
      })
      message.success('节点添加成功')
      loadGraph()
    } catch (e: unknown) {
      message.error((e as { message?: string })?.message || '添加失败')
    }
  }

  const handleUpdateNode = async (nodeId: number, values: Record<string, unknown>) => {
    try {
      await updateNode(nodeId, values)
      message.success('更新成功')
      setDrawerOpen(false)
      setSelectedNode(null)
      loadGraph()
    } catch {
      message.error('更新失败')
    }
  }

  const handleDeleteNode = async (nodeId: number) => {
    try {
      await deleteNode(nodeId)
      message.success('删除成功')
      setSelectedNode(null)
      loadGraph()
    } catch {
      message.error('删除失败')
    }
  }

  const handleAddEdge = async (values: { sourceNodeId: number; targetNodeId: number; edgeType?: string }) => {
    if (!flow.id) return
    try {
      await addEdge(flow.id, values)
      message.success('连线添加成功')
      loadGraph()
    } catch {
      message.error('添加失败')
    }
  }

  const handleDeleteEdge = async (edgeId: number) => {
    try {
      await deleteEdge(edgeId)
      message.success('删除成功')
      loadGraph()
    } catch {
      message.error('删除失败')
    }
  }

  const handleAddIntent = async (values: { intentKey: string; intentName: string; patterns: string; responseTemplate?: string }) => {
    if (!flow.id) return
    try {
      await createIntent(flow.id, values)
      message.success('意图添加成功')
      intentForm.resetFields()
      loadGraph()
    } catch {
      message.error('添加失败')
    }
  }

  const handleAddEntity = async (values: { entityKey: string; entityName: string; extractionRule: string }) => {
    if (!flow.id) return
    try {
      await createEntity(flow.id, values)
      message.success('实体添加成功')
      entityForm.resetFields()
      loadGraph()
    } catch {
      message.error('添加失败')
    }
  }

  const getNodeTypeMeta = (type?: string) =>
    NODE_TYPES.find((n) => n.type === type) || NODE_TYPES[0]

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Left Panel - Node Palette */}
      <div
        style={{
          width: 220,
          borderRight: '1px solid #f0f0f0',
          padding: 16,
          background: '#fafafa',
          overflowY: 'auto',
        }}
      >
        <Button icon={<PlusOutlined />} block onClick={() => setActiveTab('nodes')} type={activeTab === 'nodes' ? 'primary' : 'default'}>
          添加节点
        </Button>

        {activeTab === 'nodes' && (
          <div style={{ marginTop: 16 }}>
            <Form layout="vertical" onFinish={handleAddNode} form={nodeForm}>
              <Form.Item name="nodeKey" label="节点Key" rules={[{ required: true }]}>
                <Input placeholder="如: welcome_1" />
              </Form.Item>
              <Form.Item name="nodeType" label="节点类型" rules={[{ required: true }]}>
                <Select placeholder="选择类型">
                  {NODE_TYPES.map((n) => (
                    <Option key={n.type} value={n.type}>
                      {n.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Button type="primary" htmlType="submit" block>
                添加
              </Button>
            </Form>
          </div>
        )}

        <Divider />

        {/* Simple Node List */}
        <Title level={5}>节点列表</Title>
        {nodes.map((node) => {
          const meta = getNodeTypeMeta(node.nodeType)
          return (
            <Card
              key={node.id}
              size="small"
              style={{
                marginBottom: 8,
                cursor: 'pointer',
                borderColor: selectedNode?.id === node.id ? meta.color : undefined,
              }}
              onClick={() => {
                setSelectedNode(node)
                setDrawerOpen(true)
                nodeForm.setFieldsValue({
                  nodeKey: node.nodeKey,
                  nodeType: node.nodeType,
                })
              }}
            >
              <Space>
                {meta.icon}
                <Text>{node.nodeKey}</Text>
              </Space>
              <div>
                <Tag color={meta.color}>{meta.label}</Tag>
              </div>
            </Card>
          )
        })}

        {nodes.length === 0 && <Empty description="暂无节点" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
      </div>

      {/* Center - Canvas */}
      <div
        style={{
          flex: 1,
          padding: 24,
          overflowY: 'auto',
          background: '#fff',
        }}
      >
        <Row justify="space-between" style={{ marginBottom: 16 }}>
          <Space>
            <Button icon={<RobotOutlined />} onClick={onBack}>
              返回列表
            </Button>
            <Title level={4} style={{ margin: 0 }}>
              {flow.name}
            </Title>
            <Tag color={flow.status === 'PUBLISHED' ? 'green' : 'default'}>
              {flow.status === 'PUBLISHED' ? '已发布' : '草稿'}
            </Tag>
          </Space>
          <Space>
            <Button icon={<SaveOutlined />} onClick={loadGraph}>
              刷新
            </Button>
          </Space>
        </Row>

        {/* Simple Canvas - Node/Edge visualization */}
        <Card title="流程图" loading={loading}>
          <div
            style={{
              position: 'relative',
              minHeight: 400,
              background: '#fafafa',
              border: '1px solid #f0f0f0',
              borderRadius: 4,
            }}
          >
            {nodes.map((node) => {
              const meta = getNodeTypeMeta(node.nodeType)
              return (
                <Tooltip key={node.id} title={`${meta.label}: ${node.nodeKey}`}>
                  <div
                    style={{
                      position: 'absolute',
                      left: (node.positionX || 0) + 50,
                      top: (node.positionY || 0) + 50,
                      width: 120,
                      padding: '8px 12px',
                      background: meta.color,
                      color: '#fff',
                      borderRadius: 4,
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}
                    onClick={() => {
                      setSelectedNode(node)
                      setDrawerOpen(true)
                      nodeForm.setFieldsValue({
                        nodeKey: node.nodeKey,
                        nodeType: node.nodeType,
                      })
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: 12 }}>{node.nodeKey}</div>
                    <div style={{ fontSize: 10, opacity: 0.8 }}>{meta.label}</div>
                  </div>
                </Tooltip>
              )
            })}

            {/* Draw edges as SVG */}
            {nodes.length > 0 && (
              <svg
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                }}
              >
                {edges.map((edge) => {
                  const source = nodes.find((n) => n.id === edge.sourceNodeId)
                  const target = nodes.find((n) => n.id === edge.targetNodeId)
                  if (!source || !target) return null
                  const x1 = (source.positionX || 0) + 110
                  const y1 = (source.positionY || 0) + 75
                  const x2 = (target.positionX || 0) + 10
                  const y2 = (target.positionY || 0) + 75
                  return (
                    <line
                      key={edge.id}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#1890ff"
                      strokeWidth={2}
                      strokeDasharray={edge.edgeType === 'CONDITION' ? '5,5' : undefined}
                    />
                  )
                })}
              </svg>
            )}

            {nodes.length === 0 && (
              <Empty description="从左侧添加节点开始构建流程" style={{ paddingTop: 100 }} />
            )}
          </div>
        </Card>

        {/* Add Edge */}
        {nodes.length >= 2 && (
          <Card title="添加连线" size="small" style={{ marginTop: 16 }}>
            <Form
              layout="inline"
              onFinish={handleAddEdge}
            >
              <Form.Item name="sourceNodeId" rules={[{ required: true }]}>
                <Select placeholder="源节点" style={{ width: 150 }}>
                  {nodes.map((n) => (
                    <Option key={n.id} value={n.id}>
                      {n.nodeKey}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="targetNodeId" rules={[{ required: true }]}>
                <Select placeholder="目标节点" style={{ width: 150 }}>
                  {nodes.map((n) => (
                    <Option key={n.id} value={n.id}>
                      {n.nodeKey}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="edgeType">
                <Select placeholder="连线类型" style={{ width: 120 }}>
                  <Option value="DEFAULT">默认</Option>
                  <Option value="CONDITION">条件</Option>
                  <Option value="TRUE">真</Option>
                  <Option value="FALSE">假</Option>
                </Select>
              </Form.Item>
              <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
                添加
              </Button>
            </Form>
          </Card>
        )}
      </div>

      {/* Right Panel - Tabs */}
      <div style={{ width: 300, borderLeft: '1px solid #f0f0f0', padding: 16, overflowY: 'auto' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'intents',
              label: <Badge count={intents.length}>意图</Badge>,
              children: (
                <div>
                  <Form layout="vertical" onFinish={handleAddIntent} form={intentForm}>
                    <Form.Item name="intentKey" label="意图Key" rules={[{ required: true }]}>
                      <Input placeholder="如: greet" />
                    </Form.Item>
                    <Form.Item name="intentName" label="意图名称" rules={[{ required: true }]}>
                      <Input placeholder="如: 打招呼" />
                    </Form.Item>
                    <Form.Item name="patterns" label="匹配模式(JSON)" rules={[{ required: true }]}>
                      <TextArea rows={3} placeholder='["你好", "hi", "hello"]' />
                    </Form.Item>
                    <Form.Item name="responseTemplate" label="回复模板">
                      <TextArea rows={2} placeholder="你好，有什么可以帮助你的？" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block>
                      添加意图
                    </Button>
                  </Form>
                  <Divider />
                  <List
                    size="small"
                    dataSource={intents}
                    renderItem={(intent) => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={<FlagOutlined />}
                          title={intent.intentName}
                          description={
                            <Text type="secondary" ellipsis>
                              {intent.patterns}
                            </Text>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              key: 'entities',
              label: <Badge count={entities.length}>实体</Badge>,
              children: (
                <div>
                  <Form layout="vertical" onFinish={handleAddEntity} form={entityForm}>
                    <Form.Item name="entityKey" label="实体Key" rules={[{ required: true }]}>
                      <Input placeholder="如: product_name" />
                    </Form.Item>
                    <Form.Item name="entityName" label="实体名称" rules={[{ required: true }]}>
                      <Input placeholder="如: 产品名称" />
                    </Form.Item>
                    <Form.Item name="extractionRule" label="抽取规则(JSON)" rules={[{ required: true }]}>
                      <TextArea rows={3} placeholder='{"type":"regex","pattern":"..."}' />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block>
                      添加实体
                    </Button>
                  </Form>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Node Config Drawer */}
      <Drawer
        title={`节点配置: ${selectedNode?.nodeKey || ''}`}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          setSelectedNode(null)
        }}
        width={400}
      >
        {selectedNode && (
          <Form
            layout="vertical"
            initialValues={{
              nodeKey: selectedNode.nodeKey,
              nodeType: selectedNode.nodeType,
              description: selectedNode.description,
              isEnabled: selectedNode.isEnabled,
            }}
            onFinish={(values) => handleUpdateNode(selectedNode.id!, values)}
          >
            <Form.Item name="nodeKey" label="节点Key">
              <Input disabled />
            </Form.Item>
            <Form.Item name="nodeType" label="节点类型">
              <Select>
                {NODE_TYPES.map((n) => (
                  <Option key={n.type} value={n.type}>
                    {n.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="description" label="描述">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="isEnabled" label="启用">
              <Select>
                <Option value={true}>是</Option>
                <Option value={false}>否</Option>
              </Select>
            </Form.Item>
            <Form.Item label="节点配置(JSON)">
              <TextArea
                rows={6}
                defaultValue={selectedNode.config}
                placeholder='{"text": "欢迎语"}'
              />
            </Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
              <Popconfirm title="确认删除此节点？" onConfirm={() => handleDeleteNode(selectedNode.id!)}>
                <Button danger>删除节点</Button>
              </Popconfirm>
            </Space>
          </Form>
        )}
      </Drawer>
    </div>
  )
}

// ==================== Main Page ====================
export default function ChatbotBuilderPage() {
  const [currentFlow, setCurrentFlow] = useState<ChatbotFlow | null>(null)

  if (currentFlow) {
    return <FlowEditor flow={currentFlow} onBack={() => setCurrentFlow(null)} />
  }

  return <FlowListPage onSelectFlow={setCurrentFlow} />
}
