import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Button,
  Space,
  Card,
  Form,
  Input,
  Select,
  Table,
  Tag,
  Modal,
  message,
  Divider,
  Typography,
  Collapse,
  Alert,
  Tooltip,
  List,
} from 'antd'
import {
  SaveOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CopyOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { definePageMeta } from '@/hooks'
import {
  getWorkflow,
  updateWorkflow,
  validateWorkflow,
  executeWorkflow,
  type AgentWorkflow,
  type WorkflowNode,
  type WorkflowEdge,
  type WorkflowConfig,
} from '@/api/agentWorkflow'

const { Text, Title } = Typography

definePageMeta({
  path: 'ai/workflow/builder',
  title: '工作流构建器',
  parent: 'ai/workflow/list',
  isMenu: false,
})

const NODE_TYPES = [
  { value: 'START', label: '开始', color: '#1890ff', icon: '▶' },
  { value: 'AGENT', label: 'Agent', color: '#722ed1', icon: '🤖' },
  { value: 'ANALYSIS', label: '分析', color: '#fa8c16', icon: '📊' },
  { value: 'REVIEW', label: '审核', color: '#eb2f96', icon: '👁' },
  { value: 'MERGE', label: '合并', color: '#52c41a', icon: '🔀' },
  { value: 'END', label: '结束', color: '#ff4d4f', icon: '■' },
]

const NODE_TYPE_OPTIONS = NODE_TYPES.map((t) => ({ label: t.label, value: t.value }))

function newNode(type: WorkflowNode['type'], index: number): WorkflowNode {
  return {
    id: `node_${Date.now()}_${index}`,
    type,
    name: `${NODE_TYPES.find((n) => n.value === type)?.label ?? type} ${index + 1}`,
    description: '',
    config: {},
    position: { x: 100 + (index % 3) * 200, y: 100 + Math.floor(index / 3) * 150 },
  }
}

export default function AgentWorkflowBuilderPage() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const workflowId = params.id ? Number(params.id) : null
  const isEditMode = !!workflowId

  const [_loading, setLoading] = useState(isEditMode)
  const [saving, setSaving] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [workflow, setWorkflow] = useState<AgentWorkflow | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [nodes, setNodes] = useState<WorkflowNode[]>([])
  const [edges, setEdges] = useState<WorkflowEdge[]>([])
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null)
  const [nodeForm] = Form.useForm()
  const [addNodeModalOpen, setAddNodeModalOpen] = useState(false)
  const [addNodeType, setAddNodeType] = useState<WorkflowNode['type']>('AGENT')
  const [validationResult, setValidationResult] = useState<{ valid: boolean; errors: string[] } | null>(null)

  // Load existing workflow
  useEffect(() => {
    if (!isEditMode) return
    getWorkflow(workflowId!)
      .then((res: any) => {
        const w: AgentWorkflow = res?.workflow ?? res ?? {}
        setWorkflow(w)
        setName(w.name ?? '')
        setDescription(w.description ?? '')
        let config: WorkflowConfig = { nodes: [], edges: [] }
        try {
          const raw = w.workflowConfig
          if (typeof raw === 'string') {
            config = JSON.parse(raw)
          } else if (raw && typeof raw === 'object') {
            config = raw as WorkflowConfig
          }
        } catch {
          config = { nodes: [], edges: [] }
        }
        setNodes(config.nodes ?? [])
        setEdges(config.edges ?? [])
      })
      .catch(() => message.error('加载工作流失败'))
      .finally(() => setLoading(false))
  }, [isEditMode, workflowId])

  const buildConfig = useCallback((): WorkflowConfig => ({ nodes, edges }), [nodes, edges])

  const handleSave = async () => {
    if (!name.trim()) {
      message.error('请输入工作流名称')
      return
    }
    setSaving(true)
    try {
      const payload: AgentWorkflow = {
        name,
        description,
        workflowConfig: JSON.stringify(buildConfig()),
        status: workflow?.status ?? 'DRAFT',
      }
      if (isEditMode && workflowId) {
        await updateWorkflow(workflowId, { ...payload, id: workflowId })
        message.success('保存成功')
      } else {
        message.info('请先创建工作流')
      }
    } catch {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleValidate = async () => {
    try {
      const res: any = await validateWorkflow({
        name,
        description,
        workflowConfig: JSON.stringify(buildConfig()),
      })
      const data = res?.validation ?? res ?? {}
      setValidationResult(data)
      if (data.valid) {
        message.success('工作流验证通过')
      } else {
        message.warning('工作流验证失败')
      }
    } catch {
      message.error('验证请求失败')
    }
  }

  const handleExecute = async () => {
    if (!isEditMode || !workflowId) {
      message.warning('请先保存工作流后再执行')
      return
    }
    setExecuting(true)
    try {
      await executeWorkflow(workflowId)
      message.success('工作流已触发执行')
      navigate(`/ai/workflow/execution/${workflowId}`)
    } catch {
      message.error('执行失败')
    } finally {
      setExecuting(false)
    }
  }

  const handleAddNode = () => {
    const newNodeItem = newNode(addNodeType, nodes.length)
    setNodes((prev) => [...prev, newNodeItem])
    setEdges((prev) => [...prev])
    setAddNodeModalOpen(false)
    nodeForm.resetFields()
  }

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId))
    setEdges((prev) => prev.filter((e) => e.from !== nodeId && e.to !== nodeId))
    if (selectedNode?.id === nodeId) setSelectedNode(null)
  }

  const handleDuplicateNode = (node: WorkflowNode) => {
    const copy: WorkflowNode = {
      ...node,
      id: `node_${Date.now()}`,
      name: `${node.name} (副本)`,
      position: {
        x: (node.position?.x ?? 0) + 40,
        y: (node.position?.y ?? 0) + 40,
      },
    }
    setNodes((prev) => [...prev, copy])
  }

  const handleMoveNode = (nodeId: string, direction: 'up' | 'down') => {
    setNodes((prev) => {
      const idx = prev.findIndex((n) => n.id === nodeId)
      if (idx === -1) return prev
      const newNodes = [...prev]
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= newNodes.length) return prev
      ;[newNodes[idx], newNodes[targetIdx]] = [newNodes[targetIdx], newNodes[idx]]
      return newNodes
    })
  }

  const handleSelectNode = (node: WorkflowNode) => {
    setSelectedNode(node)
    nodeForm.setFieldsValue({
      name: node.name,
      description: node.description,
      type: node.type,
      config: node.config ? JSON.stringify(node.config, null, 2) : '{}',
    })
  }

  const handleNodeFormSave = () => {
    if (!selectedNode) return
    nodeForm.validateFields().then((values) => {
      let config: Record<string, unknown> = {}
      try {
        if (values.config) config = JSON.parse(values.config)
      } catch {
        message.error('节点配置 JSON 格式错误')
        return
      }
      const updated: WorkflowNode = {
        ...selectedNode,
        name: values.name,
        description: values.description,
        type: values.type,
        config,
      }
      setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? updated : n)))
      setSelectedNode(updated)
      message.success('节点配置已保存')
    })
  }

  // Edges management
  const [edgeModalOpen, setEdgeModalOpen] = useState(false)
  const [edgeForm] = Form.useForm()
  const [_addingEdge, setAddingEdge] = useState(false)

  const handleAddEdge = () => {
    setAddingEdge(true)
    setEdgeModalOpen(true)
    edgeForm.resetFields()
  }

  const handleEdgeSubmit = () => {
    edgeForm.validateFields().then((values) => {
      const fromId = values.from
      const toId = values.to
      if (fromId === toId) {
        message.error('起点和终点不能相同')
        return
      }
      if (edges.some((e) => e.from === fromId && e.to === toId)) {
        message.error('该连接已存在')
        return
      }
      setEdges((prev) => [...prev, { from: fromId, to: toId, label: values.label }])
      setEdgeModalOpen(false)
      setAddingEdge(false)
      edgeForm.resetFields()
    })
  }

  const handleDeleteEdge = (from: string, to: string) => {
    setEdges((prev) => prev.filter((e) => !(e.from === from && e.to === to)))
  }

  const nodeColumns: ColumnsType<WorkflowNode> = [
    {
      title: '节点',
      key: 'node',
      render: (_, node) => {
        const typeInfo = NODE_TYPES.find((t) => t.value === node.type)
        return (
          <Space>
            <span style={{ fontSize: 16 }}>{typeInfo?.icon}</span>
            <Tag color={typeInfo?.color}>{typeInfo?.label}</Tag>
            <span style={{ fontWeight: 500 }}>{node.name}</span>
          </Space>
        )
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_, node) => (
        <Space size="small">
          <Button size="small" onClick={() => handleSelectNode(node)}>
            配置
          </Button>
          <Button size="small" icon={<CopyOutlined />} onClick={() => handleDuplicateNode(node)} />
          <Button size="small" icon={<ArrowUpOutlined />} onClick={() => handleMoveNode(node.id, 'up')} />
          <Button size="small" icon={<ArrowDownOutlined />} onClick={() => handleMoveNode(node.id, 'down')} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteNode(node.id)} />
        </Space>
      ),
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Top Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 16px',
          borderBottom: '1px solid #f0f0f0',
          background: '#fff',
          flexShrink: 0,
        }}
      >
        <Space>
          <Input
            placeholder="工作流名称"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ width: 240 }}
          />
          <Input.TextArea
            placeholder="描述（可选）"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={1}
            style={{ width: 300 }}
          />
        </Space>
        <Space>
          <Button icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
            保存
          </Button>
          <Button icon={<CheckCircleOutlined />} onClick={handleValidate}>
            验证
          </Button>
          <Button
            type="primary"
            icon={<ThunderboltOutlined />}
            loading={executing}
            onClick={handleExecute}
            disabled={!isEditMode}
          >
            执行
          </Button>
        </Space>
      </div>

      {/* Validation Alert */}
      {validationResult && (
        <div style={{ padding: '8px 16px', flexShrink: 0 }}>
          <Alert
            type={validationResult.valid ? 'success' : 'error'}
            message={
              validationResult.valid
                ? '✅ 工作流验证通过'
                : `❌ 验证失败: ${validationResult.errors.join('; ')}`
            }
            showIcon
          />
        </div>
      )}

      {/* Main Content: 3-panel layout */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* Left Panel: Node Palette + Node List */}
        <div
          style={{
            width: 360,
            borderRight: '1px solid #f0f0f0',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Node Palette */}
          <Card
            title="节点类型"
            size="small"
            extra={
              <Button
                size="small"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setAddNodeModalOpen(true)}
              >
                添加节点
              </Button>
            }
            style={{ flexShrink: 0 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {NODE_TYPES.map((type) => (
                <Card
                  key={type.value}
                  size="small"
                  hoverable
                  onClick={() => {
                    setAddNodeType(type.value as WorkflowNode['type'])
                    setAddNodeModalOpen(true)
                  }}
                  style={{ textAlign: 'center', padding: '4px 0' }}
                >
                  <div style={{ fontSize: 20 }}>{type.icon}</div>
                  <div style={{ fontSize: 12, color: type.color }}>{type.label}</div>
                </Card>
              ))}
            </div>
          </Card>

          {/* Node List */}
          <div style={{ flex: 1, overflow: 'auto', padding: '8px 12px' }}>
            <Space style={{ marginBottom: 8 }}>
              <Text strong>节点列表</Text>
              <Tag>{nodes.length}</Tag>
            </Space>
            <Table
              size="small"
              dataSource={nodes}
              columns={nodeColumns}
              rowKey="id"
              pagination={false}
              scroll={{ y: 400 }}
              locale={{ emptyText: '暂无节点，请从上方添加' }}
              onRow={(record) => ({
                style: {
                  cursor: 'pointer',
                  background: selectedNode?.id === record.id ? '#f0f5ff' : undefined,
                },
                onClick: () => handleSelectNode(record),
              })}
            />

            {/* Edges List */}
            <Divider orientation="left" plain style={{ margin: '16px 0 8px' }}>
              连接线 ({edges.length})
            </Divider>
            <Button
              size="small"
              icon={<PlusOutlined />}
              onClick={handleAddEdge}
              disabled={nodes.length < 2}
              block
              style={{ marginBottom: 8 }}
            >
              添加连接
            </Button>
            <List
              size="small"
              dataSource={edges}
              locale={{ emptyText: '暂无连接' }}
              renderItem={(edge: WorkflowEdge) => {
                const fromNode = nodes.find((n) => n.id === edge.from)
                const toNode = nodes.find((n) => n.id === edge.to)
                return (
                  <List.Item
                    key={`${edge.from}-${edge.to}`}
                    extra={
                      <Button
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteEdge(edge.from, edge.to)}
                      />
                    }
                  >
                    <Space>
                      <span style={{ color: '#722ed1' }}>●</span>
                      <span>{fromNode?.name ?? edge.from}</span>
                      <span style={{ color: '#999' }}>→</span>
                      <span>{toNode?.name ?? edge.to}</span>
                    </Space>
                  </List.Item>
                )}
              }
            />
          </div>
        </div>

        {/* Center Panel: Visual Preview (Simplified) */}
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            background: '#fafafa',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Text strong style={{ marginBottom: 8 }}>
            工作流预览
          </Text>
          {nodes.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                color: '#999',
                padding: 40,
                border: '2px dashed #d9d9d9',
                borderRadius: 8,
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 8 }}>📋</div>
              <div>暂无节点</div>
              <div style={{ fontSize: 12 }}>请从左侧添加节点构建工作流</div>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              {nodes.map((node) => {
                const typeInfo = NODE_TYPES.find((t) => t.value === node.type)
                return (
                  <div key={node.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Card
                      size="small"
                      onClick={() => handleSelectNode(node)}
                      style={{
                        minWidth: 140,
                        cursor: 'pointer',
                        borderColor: selectedNode?.id === node.id ? typeInfo?.color : undefined,
                        boxShadow:
                          selectedNode?.id === node.id
                            ? `0 0 0 2px ${typeInfo?.color}33`
                            : undefined,
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 24 }}>{typeInfo?.icon}</div>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{node.name}</div>
                        <Tag color={typeInfo?.color} style={{ marginTop: 4 }}>
                          {typeInfo?.label}
                        </Tag>
                      </div>
                    </Card>
                    {/* Arrow to next connected node */}
                    {edges
                      .filter((e) => e.from === node.id)
                      .map((edge) => (
                        <div
                          key={edge.to}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            color: '#999',
                            fontSize: 18,
                          }}
                        >
                          → <span style={{ fontSize: 10, color: '#ccc' }}>{edge.label}</span>
                        </div>
                      ))}
                  </div>
                )
              })}
            </div>
          )}

          {/* JSON Preview */}
          <Collapse
            ghost
            items={[
              {
                key: 'json',
                label: <Text type="secondary">workflowConfig JSON</Text>,
                children: (
                  <pre
                    style={{
                      background: '#f5f5f5',
                      padding: 12,
                      borderRadius: 4,
                      fontSize: 11,
                      overflow: 'auto',
                      maxHeight: 300,
                    }}
                  >
                    {JSON.stringify(buildConfig(), null, 2)}
                  </pre>
                ),
              },
            ]}
          />
        </div>

        {/* Right Panel: Node Config */}
        <div
          style={{
            width: 320,
            borderLeft: '1px solid #f0f0f0',
            overflow: 'auto',
            padding: 12,
          }}
        >
          {!selectedNode ? (
            <div style={{ textAlign: 'center', color: '#999', marginTop: 60 }}>
              <InfoCircleOutlined style={{ fontSize: 40, marginBottom: 8 }} />
              <div>点击节点进行配置</div>
            </div>
          ) : (
            <>
              <Title level={5} style={{ marginBottom: 16 }}>
                节点配置
              </Title>
              <Form form={nodeForm} layout="vertical" size="small">
                <Form.Item name="name" label="节点名称" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="type" label="节点类型">
                  <Select options={NODE_TYPE_OPTIONS} disabled />
                </Form.Item>
                <Form.Item name="description" label="描述">
                  <Input.TextArea rows={2} />
                </Form.Item>
                <Form.Item
                  name="config"
                  label={
                    <Space>
                      <span>节点配置</span>
                      <Tooltip title="JSON 格式，如 {&quot;model&quot;: &quot;gpt-4&quot;}">
                        <InfoCircleOutlined style={{ color: '#999' }} />
                      </Tooltip>
                    </Space>
                  }
                >
                  <Input.TextArea rows={6} style={{ fontFamily: 'monospace', fontSize: 11 }} />
                </Form.Item>
                <Button type="primary" block onClick={handleNodeFormSave}>
                  保存节点配置
                </Button>
              </Form>
            </>
          )}
        </div>
      </div>

      {/* Add Node Modal */}
      <Modal
        title="添加节点"
        open={addNodeModalOpen}
        onCancel={() => {
          setAddNodeModalOpen(false)
          nodeForm.resetFields()
        }}
        onOk={() => {
          nodeForm.validateFields().then(() => {
            const type = nodeForm.getFieldValue('type')
            if (type) {
              setAddNodeType(type)
            }
            handleAddNode()
          })
        }}
        okText="添加"
        cancelText="取消"
      >
        <Form form={nodeForm} layout="vertical" initialValues={{ type: addNodeType }}>
          <Form.Item name="type" label="节点类型" rules={[{ required: true }]}>
            <Select options={NODE_TYPE_OPTIONS} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Edge Modal */}
      <Modal
        title="添加连接"
        open={edgeModalOpen}
        onCancel={() => {
          setEdgeModalOpen(false)
          setAddingEdge(false)
          edgeForm.resetFields()
        }}
        onOk={handleEdgeSubmit}
        okText="添加"
        cancelText="取消"
      >
        <Form form={edgeForm} layout="vertical">
          <Form.Item
            name="from"
            label="起点节点"
            rules={[{ required: true, message: '请选择起点节点' }]}
          >
            <Select
              placeholder="选择起点"
              options={nodes.map((n) => ({ label: n.name, value: n.id }))}
            />
          </Form.Item>
          <Form.Item
            name="to"
            label="终点节点"
            rules={[{ required: true, message: '请选择终点节点' }]}
          >
            <Select
              placeholder="选择终点"
              options={nodes.map((n) => ({ label: n.name, value: n.id }))}
            />
          </Form.Item>
          <Form.Item name="label" label="连接标签（可选）">
            <Input placeholder="如：审核通过" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
