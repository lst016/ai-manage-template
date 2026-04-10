import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  TablePaginationConfig,
  Tag,
  Textarea,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined, DeleteOutlined, EditOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons'
import request from '../../api/request'
import type { Result } from '../../api/request'

// ==================== Types ====================

export interface PromptVariable {
  name: string
  type: 'string' | 'number' | 'boolean' | 'select'
  required: boolean
  description?: string
  options?: string[] // for select type
}

export interface PromptTemplate {
  id?: number
  name: string
  description?: string
  templateContent: string
  variables?: string // JSON string of PromptVariable[]
  version?: number
  isActive?: boolean
  category?: string
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

// ==================== API ====================

const api = {
  list: (params?: { keyword?: string; category?: string }) =>
    request.get<Result<PromptTemplate[]>>('/api/prompt-template/list', { params }),

  get: (id: number) =>
    request.get<Result<PromptTemplate>>(`/api/prompt-template/${id}`),

  create: (data: Partial<PromptTemplate>) =>
    request.post<Result<{ id: number }>>('/api/prompt-template/create', data),

  update: (id: number, data: Partial<PromptTemplate>) =>
    request.put<Result<void>>(`/api/prompt-template/${id}`, data),

  delete: (id: number) =>
    request.delete<Result<void>>(`/api/prompt-template/${id}`),

  toggle: (id: number) =>
    request.post<Result<void>>(`/api/prompt-template/${id}/toggle`),

  render: (id: number, variables: Record<string, string>) =>
    request.post<Result<{ content: string }>>(`/api/prompt-template/${id}/render`, { variables }),
}

// ==================== Constants ====================

const CATEGORIES = [
  { label: '通用', value: 'general' },
  { label: '代码', value: 'code' },
  { label: '分析', value: 'analysis' },
  { label: '创意', value: 'creative' },
  { label: '问答', value: 'qa' },
]

const CATEGORY_COLORS: Record<string, string> = {
  general: 'default',
  code: 'blue',
  analysis: 'purple',
  creative: 'orange',
  qa: 'cyan',
}

const CATEGORY_LABELS: Record<string, string> = {
  general: '通用',
  code: '代码',
  analysis: '分析',
  creative: '创意',
  qa: '问答',
}

// ==================== Utils ====================

function formatDateTime(value?: string) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

function parseVariables(variablesStr?: string): PromptVariable[] {
  if (!variablesStr) return []
  try {
    return JSON.parse(variablesStr)
  } catch {
    return []
  }
}

function serializeVariables(variables: PromptVariable[]): string {
  return JSON.stringify(variables)
}

// ==================== Component ====================

export default function PromptManagementPage() {
  const [tableData, setTableData] = useState<PromptTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
  })

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerTitle, setDrawerTitle] = useState('新建模板')
  const [editingRecord, setEditingRecord] = useState<PromptTemplate | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()

  // Preview modal
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewRecord, setPreviewRecord] = useState<PromptTemplate | null>(null)
  const [previewResult, setPreviewResult] = useState('')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [variableValues, setVariableValues] = useState<Record<string, string>>({})

  // Search
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchCategory, setSearchCategory] = useState<string | undefined>()

  // ==================== Data Loading ====================

  const loadData = async () => {
    setLoading(true)
    try {
      const result = await api.list({ keyword: searchKeyword || undefined, category: searchCategory })
      setTableData(result.data || [])
      setPagination((prev) => ({ ...prev, total: result.data?.length || 0 }))
    } catch (error) {
      console.error('加载模板列表失败', error)
      message.error('加载模板列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [searchKeyword, searchCategory])

  // ==================== Handlers ====================

  const handleOpenCreate = () => {
    setEditingRecord(null)
    setDrawerTitle('新建模板')
    form.resetFields()
    form.setFieldsValue({ isActive: true, category: 'general', version: 1 })
    setDrawerOpen(true)
  }

  const handleOpenEdit = (record: PromptTemplate) => {
    setEditingRecord(record)
    setDrawerTitle('编辑模板')
    form.setFieldsValue({
      ...record,
      variables: parseVariables(record.variables),
    })
    setDrawerOpen(true)
  }

  const handleOpenPreview = (record: PromptTemplate) => {
    setPreviewRecord(record)
    setPreviewResult('')
    setVariableValues({})
    setPreviewOpen(true)
  }

  const handleDrawerClose = () => {
    setDrawerOpen(false)
    setEditingRecord(null)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      // Serialize variables array to JSON string
      const submitData: Partial<PromptTemplate> = {
        ...values,
        variables: serializeVariables(values.variables || []),
      }
      setSubmitting(true)

      if (editingRecord?.id) {
        await api.update(editingRecord.id, submitData)
        message.success('模板更新成功')
      } else {
        await api.create(submitData)
        message.success('模板创建成功')
      }

      handleDrawerClose()
      await loadData()
    } catch (error) {
      console.error('提交失败', error)
      message.error('操作失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = (record: PromptTemplate) => {
    if (!record.id) return
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除模板「${record.name}」吗？此操作不可恢复。`,
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(record.id!)
          message.success('删除成功')
          await loadData()
        } catch (error) {
          console.error('删除失败', error)
          message.error('删除失败，请稍后重试')
        }
      },
    })
  }

  const handleToggle = async (record: PromptTemplate) => {
    if (!record.id) return
    try {
      await api.toggle(record.id)
      message.success(record.isActive ? '已禁用' : '已启用')
      await loadData()
    } catch (error) {
      console.error('状态切换失败', error)
      message.error('状态切换失败，请稍后重试')
      // Revert switch UI
      await loadData()
    }
  }

  const handlePreviewRender = async () => {
    if (!previewRecord?.id) return
    setPreviewLoading(true)
    try {
      const result = await api.render(previewRecord.id, variableValues)
      setPreviewResult(result.data?.content || '')
    } catch (error) {
      console.error('渲染预览失败', error)
      message.error('渲染预览失败，请检查变量输入')
    } finally {
      setPreviewLoading(false)
    }
  }

  // ==================== Columns ====================

  const columns: ColumnsType<PromptTemplate> = [
    {
      title: '模板名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <Space direction="vertical" size={0}>
          <span style={{ fontWeight: 600 }}>{name}</span>
          {record.description && (
            <span style={{ color: '#999', fontSize: 12 }}>{record.description}</span>
          )}
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (category: string) => (
        <Tag color={CATEGORY_COLORS[category] || 'default'}>
          {CATEGORY_LABELS[category] || category}
        </Tag>
      ),
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (v: number) => <Tag>v{v || 1}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean, record) => (
        <Switch
          checked={isActive}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={() => void handleToggle(record)}
        />
      ),
    },
    {
      title: '变量数',
      key: 'variableCount',
      width: 90,
      render: (_: unknown, record) => {
        const vars = parseVariables(record.variables)
        return <span>{vars.length}</span>
      },
    },
    {
      title: '创建人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 120,
      render: (v?: string) => v || '-',
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 170,
      render: (v?: string) => formatDateTime(v),
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      render: (_: unknown, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => void handleOpenPreview(record)}
          >
            预览
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => void handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  // ==================== Render ====================

  const previewVariables = previewRecord ? parseVariables(previewRecord.variables) : []

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        {/* Search Bar */}
        <Card size="small">
          <Row gutter={12} align="middle">
            <Col flex="auto">
              <Space wrap>
                <Input.Search
                  placeholder="搜索模板名称"
                  style={{ width: 240 }}
                  allowClear
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onSearch={(val) => setSearchKeyword(val)}
                />
                <Select
                  placeholder="选择分类"
                  style={{ width: 140 }}
                  allowClear
                  value={searchCategory}
                  onChange={setSearchCategory}
                  options={CATEGORIES}
                />
              </Space>
            </Col>
            <Col>
              <Space>
                <Button icon={<ReloadOutlined />} onClick={() => void loadData()} loading={loading}>
                  刷新
                </Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
                  新建模板
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Table */}
        <Card>
          <Table
            rowKey="id"
            loading={loading}
            columns={columns}
            dataSource={tableData}
            pagination={pagination}
            onChange={(p) => setPagination(p)}
            size="middle"
          />
        </Card>
      </Space>

      {/* Create/Edit Drawer */}
      <Drawer
        title={drawerTitle}
        placement="right"
        width={640}
        open={drawerOpen}
        onClose={handleDrawerClose}
        extra={
          <Space>
            <Button onClick={handleDrawerClose}>取消</Button>
            <Button type="primary" loading={submitting} onClick={() => void handleSubmit()}>
              保存
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" requiredMark="optional">
          <Form.Item
            name="name"
            label="模板名称"
            rules={[{ required: true, message: '请输入模板名称' }]}
          >
            <Input placeholder="请输入模板名称" maxLength={100} showCount />
          </Form.Item>

          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="模板描述（可选）" rows={2} maxLength={500} showCount />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="分类"
                rules={[{ required: true, message: '请选择分类' }]}
              >
                <Select placeholder="选择分类" options={CATEGORIES} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="version" label="版本号" rules={[{ required: true }]}>
                <Input type="number" placeholder="版本号" min={1} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="isActive" label="启用状态" valuePropName="checked" initialValue={true}>
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>

          <Form.Item
            name="templateContent"
            label="模板内容"
            rules={[{ required: true, message: '请输入模板内容' }]}
            extra={
              <span style={{ color: '#999', fontSize: 12 }}>
                支持 <code style={{ background: '#f5f5f5', padding: '1px 4px' }}>{'{{variable}}'}</code>{' '}
                语法声明变量
              </span>
            }
          >
            <Input.TextArea
              placeholder={'例如：你是一个{{role}}，请帮我分析{{topic}}\n\n要求：\n1. \n2. '}
              rows={12}
              style={{ fontFamily: 'SFMono-Regular, Consolas, monospace' }}
            />
          </Form.Item>

          {/* Variable Editor */}
          <Form.Item label="变量定义" name="variables">
            <VariableEditor />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Preview Modal */}
      <Modal
        title={
          <Space>
            <EyeOutlined />
            <span>渲染预览 — {previewRecord?.name}</span>
          </Space>
        }
        open={previewOpen}
        width={800}
        onCancel={() => setPreviewOpen(false)}
        footer={
          <Space>
            <Button onClick={() => setPreviewOpen(false)}>关闭</Button>
            <Button
              type="primary"
              loading={previewLoading}
              onClick={() => void handlePreviewRender()}
            >
              渲染
            </Button>
          </Space>
        }
      >
        <Row gutter={16}>
          <Col span={10}>
            <Card title="变量输入" size="small" style={{ height: '100%' }}>
              {previewVariables.length === 0 ? (
                <p style={{ color: '#999', textAlign: 'center', margin: '40px 0' }}>
                  此模板暂无变量定义
                </p>
              ) : (
                <Space direction="vertical" size="middle" style={{ display: 'flex', width: '100%' }}>
                  {previewVariables.map((v) => (
                    <Form.Item
                      key={v.name}
                      label={
                        <Space size={4}>
                          <code style={{ background: '#f5f5f5', padding: '1px 4px' }}>{'{{' + v.name + '}}'}</code>
                          {v.required && <Tag color="red" style={{ marginLeft: 4 }}>必填</Tag>}
                        </Space>
                      }
                      style={{ marginBottom: 0 }}
                    >
                      {v.type === 'boolean' ? (
                        <Select
                          placeholder={`选择${v.name}`}
                          value={variableValues[v.name]}
                          onChange={(val) =>
                            setVariableValues((prev) => ({ ...prev, [v.name]: val }))
                          }
                          options={[
                            { label: '是', value: 'true' },
                            { label: '否', value: 'false' },
                          ]}
                        />
                      ) : v.type === 'select' && v.options ? (
                        <Select
                          placeholder={`选择${v.name}`}
                          value={variableValues[v.name]}
                          onChange={(val) =>
                            setVariableValues((prev) => ({ ...prev, [v.name]: val }))
                          }
                          options={v.options.map((opt) => ({ label: opt, value: opt }))}
                        />
                      ) : (
                        <Input
                          placeholder={v.description || `输入 ${v.name}`}
                          value={variableValues[v.name]}
                          onChange={(e) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [v.name]: e.target.value,
                            }))
                          }
                        />
                      )}
                    </Form.Item>
                  ))}
                </Space>
              )}
            </Card>
          </Col>

          <Col span={14}>
            <Card title="渲染结果" size="small" style={{ height: '100%' }}>
              <pre
                style={{
                  background: '#fafafa',
                  padding: 16,
                  borderRadius: 8,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'SFMono-Regular, Consolas, monospace',
                  fontSize: 13,
                  minHeight: 120,
                  marginBottom: 0,
                }}
              >
                {previewResult || (
                  <span style={{ color: '#bbb' }}>点击「渲染」按钮查看结果</span>
                )}
              </pre>
            </Card>
          </Col>
        </Row>
      </Modal>
    </div>
  )
}

// ==================== Variable Editor Sub-component ====================

function VariableEditor() {
  const form = Form.useFormInstance()
  const variables = Form.useWatch('variables', form) || []

  const addVariable = () => {
    const newVar: PromptVariable = {
      name: '',
      type: 'string',
      required: true,
    }
    form.setFieldsValue({ variables: [...variables, newVar] })
  }

  const removeVariable = (index: number) => {
    const updated = variables.filter((_: PromptVariable, i: number) => i !== index)
    form.setFieldsValue({ variables: updated })
  }

  const updateVariable = (index: number, field: keyof PromptVariable, value: unknown) => {
    const updated = variables.map((v: PromptVariable, i: number) =>
      i === index ? { ...v, [field]: value } : v
    )
    form.setFieldsValue({ variables: updated })
  }

  return (
    <Card size="small" style={{ background: '#fafafa' }}>
      {variables.length === 0 ? (
        <p style={{ color: '#999', textAlign: 'center', margin: '16px 0' }}>
          暂无变量定义，点击下方按钮添加
        </p>
      ) : (
        <Space direction="vertical" size="middle" style={{ display: 'flex', width: '100%' }}>
          {variables.map((v: PromptVariable, index: number) => (
            <Row key={index} gutter={8} align="middle">
              <Col flex="none">
                <Input
                  placeholder="变量名"
                  value={v.name}
                  onChange={(e) => updateVariable(index, 'name', e.target.value)}
                  style={{ width: 120 }}
                />
              </Col>
              <Col flex="none">
                <Select
                  value={v.type}
                  onChange={(val) => updateVariable(index, 'type', val)}
                  style={{ width: 110 }}
                  options={[
                    { label: '字符串', value: 'string' },
                    { label: '数字', value: 'number' },
                    { label: '布尔', value: 'boolean' },
                    { label: '选择', value: 'select' },
                  ]}
                />
              </Col>
              <Col flex="none">
                <Switch
                  checked={v.required}
                  onChange={(val) => updateVariable(index, 'required', val)}
                  checkedChildren="必填"
                  unCheckedChildren="可选"
                />
              </Col>
              <Col flex="auto">
                <Input
                  placeholder="描述（可选）"
                  value={v.description}
                  onChange={(e) => updateVariable(index, 'description', e.target.value)}
                />
              </Col>
              <Col flex="none">
                {v.type === 'select' && (
                  <Input
                    placeholder="选项逗号分隔"
                    value={(v as PromptVariable & { optionsStr?: string }).optionsStr || ''}
                    onChange={(e) =>
                      updateVariable(index, 'options', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))
                    }
                    style={{ width: 160 }}
                  />
                )}
              </Col>
              <Col flex="none">
                <Button
                  type="text"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => void removeVariable(index)}
                />
              </Col>
            </Row>
          ))}
        </Space>
      )}
      <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addVariable} style={{ marginTop: 12 }}>
        添加变量
      </Button>
    </Card>
  )
}
