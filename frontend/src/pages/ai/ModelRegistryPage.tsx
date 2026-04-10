import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  Typography
} from 'antd'
import {
  ApiOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  LineChartOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../api/request'

const { Text, Title } = Typography

// ===================== Types =====================

export interface ModelRegistry {
  id?: number
  modelKey: string
  modelName: string
  provider: string
  endpoint?: string
  apiKeyEncrypted?: string
  description?: string
  contextWindow?: number
  capabilities?: string
  costPer1kInput?: number
  costPer1kOutput?: number
  avgLatencyMs?: number
  accuracyScore?: number
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ModelCompareItem extends ModelRegistry {
  inputCostDisplay: string
  outputCostDisplay: string
  latencyDisplay: string
  accuracyDisplay: string
}

// ===================== API =====================

const api = {
  list: () => request.get<{ code: number; data: ModelRegistry[] }>('/api/model-registry/list'),
  get: (id: number) =>
    request.get<{ code: number; data: ModelRegistry }>(`/api/model-registry/${id}`),
  create: (data: Partial<ModelRegistry>) =>
    request.post<{ code: number; data: { id: number } }>('/api/model-registry/create', data),
  update: (id: number, data: Partial<ModelRegistry>) =>
    request.put(`/api/model-registry/${id}`, data),
  delete: (id: number) => request.delete(`/api/model-registry/${id}`),
  toggle: (id: number) =>
    request.post<{ code: number }>(`/api/model-registry/${id}/toggle`),
  updateStats: (id: number, data: { avgLatencyMs?: number; accuracyScore?: number }) =>
    request.post<{ code: number }>(`/api/model-registry/${id}/stats`, data),
  compare: (ids: number[]) =>
    request.post<{ code: number; data: ModelRegistry[] }>('/api/model-registry/compare', ids),
}

// ===================== Helpers =====================

const PROVIDERS = ['openai', 'anthropic', 'google', 'local', 'custom']

function formatDateTime(value?: string) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function formatCost(value?: number) {
  if (value === undefined || value === null) return '-'
  return `$${value.toFixed(4)}`
}

function formatLatency(value?: number) {
  if (value === undefined || value === null) return '-'
  return `${value} ms`
}

function formatAccuracy(value?: number) {
  if (value === undefined || value === null) return '-'
  return `${(value * 100).toFixed(1)}%`
}

function getProviderColor(provider: string) {
  const map: Record<string, string> = {
    openai: 'green',
    anthropic: 'orange',
    google: 'blue',
    local: 'purple',
    custom: 'default',
  }
  return map[provider] || 'default'
}

function buildCompareData(models: ModelRegistry[]): ModelCompareItem[] {
  return models.map((m) => ({
    ...m,
    inputCostDisplay: formatCost(m.costPer1kInput),
    outputCostDisplay: formatCost(m.costPer1kOutput),
    latencyDisplay: formatLatency(m.avgLatencyMs),
    accuracyDisplay: formatAccuracy(m.accuracyScore),
  }))
}

// ===================== Stats Update Modal =====================

interface StatsModalProps {
  open: boolean
  model: ModelRegistry | null
  onClose: () => void
  onSuccess: () => void
}

function StatsUpdateModal({ open, model, onClose, onSuccess }: StatsModalProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && model) {
      form.setFieldsValue({
        avgLatencyMs: model.avgLatencyMs ?? undefined,
        accuracyScore: model.accuracyScore ?? undefined,
      })
    }
  }, [open, model, form])

  const handleOk = async () => {
    if (!model?.id) return
    try {
      const values = await form.validateFields()
      setLoading(true)
      await api.updateStats(model.id, {
        avgLatencyMs: values.avgLatencyMs,
        accuracyScore: values.accuracyScore,
      })
      message.success('统计数据更新成功')
      onSuccess()
      onClose()
    } catch {
      message.error('更新失败，请检查输入')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="更新模型统计"
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      confirmLoading={loading}
      okText="保存"
      cancelText="取消"
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
          模型：{model?.modelName}（{model?.modelKey}）
        </Text>
        <Form.Item
          name="avgLatencyMs"
          label="平均延迟 (ms)"
          rules={[{ required: true, message: '请输入平均延迟' }]}
        >
          <InputNumber min={0} max={999999} style={{ width: '100%' }} placeholder="如 120" />
        </Form.Item>
        <Form.Item
          name="accuracyScore"
          label="准确率评分"
          rules={[{ required: true, message: '请输入准确率评分' }]}
          extra="请输入 0~1 之间的小数，如 0.92 表示 92%"
        >
          <InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} placeholder="如 0.92" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

// ===================== Compare Modal =====================

interface CompareModalProps {
  open: boolean
  selectedIds: number[]
  onClose: () => void
  onSuccess: () => void
}

function CompareModal({ open, selectedIds, onClose, onSuccess }: CompareModalProps) {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState<ModelCompareItem[]>([])

  useEffect(() => {
    if (!open || selectedIds.length < 2) {
      setModels([])
      return
    }
    const fetchCompare = async () => {
      setLoading(true)
      try {
        const res = await api.compare(selectedIds)
        if (res.code === 0) {
          setModels(buildCompareData(res.data))
        } else {
          message.error('模型对比加载失败')
        }
      } catch {
        message.error('模型对比请求失败')
      } finally {
        setLoading(false)
      }
    }
    void fetchCompare()
  }, [open, selectedIds])

  const columns: ColumnsType<ModelCompareItem> = [
    {
      title: '指标',
      dataIndex: 'label',
      key: 'label',
      width: 140,
      render: () => (
        <Space direction="vertical" size={0}>
          <Text strong>模型名称</Text>
          <Text strong>模型标识</Text>
          <Text strong>提供商</Text>
          <Text strong>上下文窗口</Text>
          <Text strong>输入成本</Text>
          <Text strong>输出成本</Text>
          <Text strong>平均延迟</Text>
          <Text strong>准确率</Text>
          <Text strong>状态</Text>
        </Space>
      ),
    },
    ...models.map((m) => ({
      title: m.modelName,
      key: String(m.id),
      width: 200,
      render: () => (
        <Space direction="vertical" size={0}>
          <Text>{m.modelName}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {m.modelKey}
          </Text>
          <Tag color={getProviderColor(m.provider)}>{m.provider}</Tag>
          <Text>{m.contextWindow ? `${m.contextWindow.toLocaleString()} tokens` : '-'}</Text>
          <Text>{m.inputCostDisplay}</Text>
          <Text>{m.outputCostDisplay}</Text>
          <Text>{m.latencyDisplay}</Text>
          <Text>{m.accuracyDisplay}</Text>
          <Badge
            status={m.isActive ? 'success' : 'default'}
            text={m.isActive ? '启用' : '禁用'}
          />
        </Space>
      ),
    })),
  ]

  return (
    <Modal
      title={
        <Space>
          <LineChartOutlined />
          <span>模型性能对比</span>
        </Space>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
        <Button key="refresh" onClick={onSuccess} icon={<ReloadOutlined />}>
          刷新
        </Button>,
      ]}
      width={Math.max(600, models.length * 200 + 180)}
      destroyOnClose
    >
      {selectedIds.length < 2 ? (
        <Text type="secondary">请至少选择 2 个模型进行对比</Text>
      ) : (
        <Table
          rowKey="id"
          loading={loading}
          dataSource={models}
          columns={columns}
          pagination={false}
          scroll={{ x: true }}
          size="middle"
        />
      )}
    </Modal>
  )
}

// ===================== Form Drawer =====================

interface ModelDrawerProps {
  open: boolean
  editingModel: ModelRegistry | null
  onClose: () => void
  onSuccess: () => void
}

function ModelDrawer({ open, editingModel, onClose, onSuccess }: ModelDrawerProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      if (editingModel) {
        form.setFieldsValue(editingModel)
      } else {
        form.resetFields()
        form.setFieldsValue({ isActive: true })
      }
    }
  }, [open, editingModel, form])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      if (editingModel?.id) {
        await api.update(editingModel.id, values)
        message.success('模型更新成功')
      } else {
        await api.create(values)
        message.success('模型创建成功')
      }
      onSuccess()
      onClose()
    } catch {
      message.error('操作失败，请检查输入')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Drawer
      title={editingModel ? '编辑模型' : '新建模型'}
      width={520}
      open={open}
      onClose={onClose}
      extra={
        <Space>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" loading={loading} onClick={handleOk}>
            {editingModel ? '保存' : '创建'}
          </Button>
        </Space>
      }
      destroyOnClose
    >
      <Form form={form} layout="vertical" scrollToFirstError>
        <Form.Item
          name="modelKey"
          label="模型标识"
          rules={[{ required: true, message: '请输入模型标识，如 gpt-4' }]}
          extra="唯一标识，如 gpt-4、claude-3-opus"
        >
          <Input placeholder="gpt-4" />
        </Form.Item>

        <Form.Item
          name="modelName"
          label="显示名称"
          rules={[{ required: true, message: '请输入显示名称' }]}
        >
          <Input placeholder="GPT-4" />
        </Form.Item>

        <Form.Item
          name="provider"
          label="提供商"
          rules={[{ required: true, message: '请选择提供商' }]}
        >
          <Select placeholder="选择提供商" options={PROVIDERS.map((p) => ({ value: p, label: p }))} />
        </Form.Item>

        <Form.Item name="endpoint" label="API 端点" extra="可选，模型调用的 API 地址">
          <Input placeholder="https://api.openai.com/v1" />
        </Form.Item>

        <Form.Item name="description" label="描述">
          <Input.TextArea rows={2} placeholder="模型描述信息" />
        </Form.Item>

        <Form.Item name="contextWindow" label="上下文窗口 (tokens)">
          <InputNumber min={0} style={{ width: '100%' }} placeholder="如 128000" />
        </Form.Item>

        <Form.Item name="capabilities" label="功能列表" extra="JSON 格式，如 ["chat","vision"]">
          <Input.TextArea rows={2} placeholder='["chat", "vision"]' />
        </Form.Item>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item name="costPer1kInput" label="输入成本 ($/1k tokens)">
              <InputNumber min={0} step={0.0001} style={{ width: '100%' }} placeholder="0.01" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="costPer1kOutput" label="输出成本 ($/1k tokens)">
              <InputNumber min={0} step={0.0001} style={{ width: '100%' }} placeholder="0.03" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item name="avgLatencyMs" label="平均延迟 (ms)">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="120" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="accuracyScore" label="准确率评分" extra="0~1 之间的小数">
              <InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} placeholder="0.92" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="isActive" label="启用状态" valuePropName="checked" initialValue>
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
      </Form>
    </Drawer>
  )
}

// ===================== Main Page =====================

export default function ModelRegistryPage() {
  const [dataSource, setDataSource] = useState<ModelRegistry[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingModel, setEditingModel] = useState<ModelRegistry | null>(null)

  // Compare
  const [compareOpen, setCompareOpen] = useState(false)

  // Stats
  const [statsModalOpen, setStatsModalOpen] = useState(false)
  const [statsModel, setStatsModel] = useState<ModelRegistry | null>(null)

  // Search
  const [searchName, setSearchName] = useState('')
  const [searchProvider, setSearchProvider] = useState<string | undefined>()
  const [searchActive, setSearchActive] = useState<boolean | undefined>()

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = await api.list()
      if (res.code === 0) {
        setDataSource(res.data)
      } else {
        message.error('加载模型列表失败')
      }
    } catch {
      message.error('模型列表请求失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchList()
  }, [])

  const handleToggle = async (record: ModelRegistry) => {
    if (!record.id) return
    try {
      await api.toggle(record.id)
      message.success(`${record.isActive ? '禁用' : '启用'}成功`)
      void fetchList()
    } catch {
      message.error('状态切换失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await api.delete(id)
      message.success('删除成功')
      void fetchList()
    } catch {
      message.error('删除失败')
    }
  }

  const handleOpenEdit = (record: ModelRegistry) => {
    setEditingModel(record)
    setDrawerOpen(true)
  }

  const handleOpenCreate = () => {
    setEditingModel(null)
    setDrawerOpen(true)
  }

  const handleOpenStats = (record: ModelRegistry) => {
    setStatsModel(record)
    setStatsModalOpen(true)
  }

  const handleCompare = () => {
    if (selectedRowKeys.length < 2) {
      message.warning('请至少选择 2 个模型进行对比')
      return
    }
    setCompareOpen(true)
  }

  // Filtered data
  const filteredData = dataSource.filter((item) => {
    const matchName =
      !searchName ||
      item.modelName.toLowerCase().includes(searchName.toLowerCase()) ||
      (item.modelKey?.toLowerCase().includes(searchName.toLowerCase()) ?? false)
    const matchProvider = !searchProvider || item.provider === searchProvider
    const matchActive = searchActive === undefined || item.isActive === searchActive
    return matchName && matchProvider && matchActive
  })

  // Stats summary
  const totalModels = dataSource.length
  const activeModels = dataSource.filter((m) => m.isActive).length
  const avgLatency =
    dataSource.filter((m) => m.avgLatencyMs).reduce((sum, m) => sum + (m.avgLatencyMs ?? 0), 0) /
      dataSource.filter((m) => m.avgLatencyMs).length || 0
  const avgAccuracy =
    dataSource.filter((m) => m.accuracyScore).reduce((sum, m) => sum + (m.accuracyScore ?? 0), 0) /
      dataSource.filter((m) => m.accuracyScore).length || 0

  const columns: ColumnsType<ModelRegistry> = [
    {
      title: '模型',
      key: 'model',
      width: 220,
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text strong>{record.modelName}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.modelKey}
          </Text>
        </Space>
      ),
    },
    {
      title: '提供商',
      dataIndex: 'provider',
      key: 'provider',
      width: 120,
      render: (value: string) => <Tag color={getProviderColor(value)}>{value}</Tag>,
    },
    {
      title: '上下文',
      dataIndex: 'contextWindow',
      key: 'contextWindow',
      width: 130,
      render: (v?: number) => (v ? `${v.toLocaleString()} tokens` : '-'),
    },
    {
      title: '输入成本',
      dataIndex: 'costPer1kInput',
      key: 'costPer1kInput',
      width: 110,
      render: (v?: number) => formatCost(v),
    },
    {
      title: '输出成本',
      dataIndex: 'costPer1kOutput',
      key: 'costPer1kOutput',
      width: 110,
      render: (v?: number) => formatCost(v),
    },
    {
      title: '延迟',
      dataIndex: 'avgLatencyMs',
      key: 'avgLatencyMs',
      width: 100,
      render: (v?: number) => formatLatency(v),
    },
    {
      title: '准确率',
      dataIndex: 'accuracyScore',
      key: 'accuracyScore',
      width: 90,
      render: (v?: number) => formatAccuracy(v),
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 90,
      render: (value: boolean) => (
        <Badge status={value ? 'success' : 'default'} text={value ? '启用' : '禁用'} />
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleOpenEdit(record)}
          >
            编辑
          </Button>
          <Button
            size="small"
            type="link"
            icon={<LineChartOutlined />}
            onClick={() => handleOpenStats(record)}
          >
            统计
          </Button>
          <Button
            size="small"
            type="link"
            onClick={() => void handleToggle(record)}
            style={{ color: record.isActive ? '#faad14' : '#52c41a' }}
          >
            {record.isActive ? '禁用' : '启用'}
          </Button>
          <Popconfirm
            title="确定删除该模型？"
            onConfirm={() => {
              if (record.id) void handleDelete(record.id)
            }}
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  }

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Statistic
                title="模型总数"
                value={totalModels}
                prefix={<ApiOutlined />}
              />
            </Col>
            <Col xs={24} md={6}>
              <Statistic
                title="已启用"
                value={activeModels}
                valueStyle={{ color: '#52c41a' }}
                prefix={<CheckCircleOutlined />}
              />
            </Col>
            <Col xs={24} md={6}>
              <Statistic
                title="平均延迟"
                value={avgLatency ? avgLatency.toFixed(0) : '-'}
                suffix="ms"
                prefix={<ApiOutlined />}
              />
            </Col>
            <Col xs={24} md={6}>
              <Statistic
                title="平均准确率"
                value={avgAccuracy ? (avgAccuracy * 100).toFixed(1) : '-'}
                suffix="%"
                prefix={<ApiOutlined />}
              />
            </Col>
          </Row>
        </Card>

        <Card
          title="模型注册中心"
          extra={
            <Space wrap>
              <Input
                prefix={<SearchOutlined />}
                placeholder="搜索名称 / 标识"
                style={{ width: 200 }}
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                allowClear
              />
              <Select
                placeholder="提供商"
                style={{ width: 130 }}
                value={searchProvider}
                onChange={(v) => setSearchProvider(v)}
                allowClear
                options={PROVIDERS.map((p) => ({ value: p, label: p }))}
              />
              <Select
                placeholder="状态"
                style={{ width: 100 }}
                value={searchActive}
                onChange={(v) => setSearchActive(v)}
                allowClear
                options={[
                  { value: true, label: '启用' },
                  { value: false, label: '禁用' },
                ]}
              />
              <Button icon={<ReloadOutlined />} onClick={() => void fetchList()}>
                刷新
              </Button>
              <Button
                icon={<LineChartOutlined />}
                disabled={selectedRowKeys.length < 2}
                onClick={handleCompare}
              >
                对比 ({selectedRowKeys.length})
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
                新建模型
              </Button>
            </Space>
          }
        >
          <Table
            rowKey="id"
            loading={loading}
            dataSource={filteredData}
            columns={columns}
            rowSelection={rowSelection}
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
            scroll={{ x: 1100 }}
            size="middle"
          />
        </Card>
      </Space>

      <ModelDrawer
        open={drawerOpen}
        editingModel={editingModel}
        onClose={() => setDrawerOpen(false)}
        onSuccess={() => void fetchList()}
      />

      <CompareModal
        open={compareOpen}
        selectedIds={selectedRowKeys as number[]}
        onClose={() => setCompareOpen(false)}
        onSuccess={handleCompare}
      />

      <StatsUpdateModal
        open={statsModalOpen}
        model={statsModel}
        onClose={() => setStatsModalOpen(false)}
        onSuccess={() => void fetchList()}
      />
    </div>
  )
}
