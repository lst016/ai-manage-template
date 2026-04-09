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
import type { ColumnsType } from 'antd/es/table'
import {
  HistoryOutlined,
  PlusOutlined,
  ThunderboltOutlined
} from '@ant-design/icons'
import { Workflow, workflowApi } from '../../api/workflow'
import {
  TriggerOperator,
  WorkflowTrigger,
  formatTriggerCondition,
  parseTriggerCondition,
  workflowTriggerApi
} from '../../api/workflowTrigger'

const { Paragraph, Text } = Typography
const { TextArea } = Input

const HISTORY_STORAGE_KEY = 'workflow-trigger-history-v25'

interface TriggerFormValues {
  name: string
  description?: string
  sourceTable: string
  targetWorkflowId?: number
  enabled: boolean
  conditionColumn?: string
  conditionOperator?: TriggerOperator
  conditionValue?: string
}

interface TriggerHistoryItem {
  id: string
  triggerId?: number
  triggerName: string
  action: 'create' | 'update' | 'delete' | 'toggle' | 'test'
  result: 'success' | 'failed'
  message: string
  createdAt: string
}

const OPERATOR_OPTIONS: { label: string; value: TriggerOperator }[] = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'ne' },
  { label: '大于', value: 'gt' },
  { label: '大于等于', value: 'gte' },
  { label: '小于', value: 'lt' },
  { label: '小于等于', value: 'lte' },
  { label: '包含', value: 'contains' }
]

function getWorkflowsFromResponse(response: unknown): Workflow[] {
  if (Array.isArray(response)) {
    return response as Workflow[]
  }

  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    Array.isArray((response as { data?: unknown }).data)
  ) {
    return (response as { data: Workflow[] }).data
  }

  return []
}

function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }

  return value.replace('T', ' ').slice(0, 19)
}

function parseConditionValue(value?: string) {
  if (!value?.trim()) {
    return null
  }

  if (value === 'true') {
    return true
  }

  if (value === 'false') {
    return false
  }

  const numericValue = Number(value)
  if (!Number.isNaN(numericValue) && value.trim() !== '') {
    return numericValue
  }

  return value
}

function readHistory() {
  if (typeof window === 'undefined') {
    return [] as TriggerHistoryItem[]
  }

  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as TriggerHistoryItem[]) : []
  } catch {
    return []
  }
}

function persistHistory(history: TriggerHistoryItem[]) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 20)))
}

export default function TriggerPage() {
  const [form] = Form.useForm<TriggerFormValues>()
  const [triggers, setTriggers] = useState<WorkflowTrigger[]>([])
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [history, setHistory] = useState<TriggerHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingTrigger, setEditingTrigger] = useState<WorkflowTrigger | null>(null)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 })
  const [testModalOpen, setTestModalOpen] = useState(false)
  const [testingTrigger, setTestingTrigger] = useState<WorkflowTrigger | null>(null)
  const [testPayload, setTestPayload] = useState('{\n  "status": "approved"\n}')
  const [testLoading, setTestLoading] = useState(false)

  const appendHistory = (item: Omit<TriggerHistoryItem, 'id' | 'createdAt'>) => {
    setHistory((current) => {
      const nextHistory = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: new Date().toISOString(),
          ...item
        },
        ...current
      ].slice(0, 20)

      persistHistory(nextHistory)
      return nextHistory
    })
  }

  const loadTriggers = async (current = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const result = await workflowTriggerApi.list({ page: current - 1, size: pageSize })
      setTriggers(result.items)
      setPagination({ current, pageSize, total: result.total })
    } catch (error) {
      console.error('加载触发规则失败', error)
      message.error('加载触发规则失败')
    } finally {
      setLoading(false)
    }
  }

  const loadWorkflows = async () => {
    try {
      const response = await workflowApi.list()
      setWorkflows(getWorkflowsFromResponse(response))
    } catch (error) {
      console.error('加载工作流失败', error)
      message.error('加载工作流列表失败')
    }
  }

  useEffect(() => {
    setHistory(readHistory())
    void loadTriggers()
    void loadWorkflows()
  }, [])

  const openCreateDrawer = () => {
    setEditingTrigger(null)
    form.resetFields()
    form.setFieldsValue({
      enabled: true,
      conditionOperator: 'eq'
    })
    setDrawerOpen(true)
  }

  const openEditDrawer = (trigger: WorkflowTrigger) => {
    const condition = parseTriggerCondition(trigger.triggerCondition)
    setEditingTrigger(trigger)
    form.setFieldsValue({
      name: trigger.name,
      description: trigger.description,
      sourceTable: trigger.sourceTable,
      targetWorkflowId: trigger.targetWorkflowId,
      enabled: trigger.enabled ?? true,
      conditionColumn: condition?.column,
      conditionOperator: condition?.operator ?? 'eq',
      conditionValue:
        condition?.value === null || condition?.value === undefined ? undefined : String(condition.value)
    })
    setDrawerOpen(true)
  }

  const closeDrawer = () => {
    setDrawerOpen(false)
    setEditingTrigger(null)
    form.resetFields()
  }

  const handleSubmit = async (values: TriggerFormValues) => {
    const payload: Partial<WorkflowTrigger> = {
      name: values.name.trim(),
      description: values.description?.trim(),
      sourceTable: values.sourceTable.trim(),
      targetWorkflowId: values.targetWorkflowId,
      enabled: values.enabled
    }

    if (values.conditionColumn?.trim()) {
      payload.triggerCondition = JSON.stringify({
        column: values.conditionColumn.trim(),
        operator: values.conditionOperator ?? 'eq',
        value: parseConditionValue(values.conditionValue)
      })
    }

    setSubmitting(true)
    try {
      if (editingTrigger?.id) {
        await workflowTriggerApi.update(editingTrigger.id, payload)
        appendHistory({
          triggerId: editingTrigger.id,
          triggerName: values.name,
          action: 'update',
          result: 'success',
          message: '触发规则已更新'
        })
        message.success('触发规则更新成功')
      } else {
        const result = await workflowTriggerApi.create(payload)
        appendHistory({
          triggerId: result.id,
          triggerName: values.name,
          action: 'create',
          result: 'success',
          message: '触发规则已创建'
        })
        message.success('触发规则创建成功')
      }

      closeDrawer()
      await loadTriggers()
    } catch (error) {
      console.error('保存触发规则失败', error)
      appendHistory({
        triggerId: editingTrigger?.id,
        triggerName: values.name,
        action: editingTrigger?.id ? 'update' : 'create',
        result: 'failed',
        message: '保存失败'
      })
      message.error('保存触发规则失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (trigger: WorkflowTrigger) => {
    try {
      await workflowTriggerApi.delete(trigger.id)
      appendHistory({
        triggerId: trigger.id,
        triggerName: trigger.name,
        action: 'delete',
        result: 'success',
        message: '触发规则已删除'
      })
      message.success('触发规则删除成功')
      await loadTriggers()
    } catch (error) {
      console.error('删除触发规则失败', error)
      appendHistory({
        triggerId: trigger.id,
        triggerName: trigger.name,
        action: 'delete',
        result: 'failed',
        message: '删除失败'
      })
      message.error('删除触发规则失败')
    }
  }

  const handleToggle = async (trigger: WorkflowTrigger, enabled: boolean) => {
    try {
      await workflowTriggerApi.update(trigger.id, { enabled })
      appendHistory({
        triggerId: trigger.id,
        triggerName: trigger.name,
        action: 'toggle',
        result: 'success',
        message: enabled ? '规则已启用' : '规则已停用'
      })
      message.success(enabled ? '规则已启用' : '规则已停用')
      await loadTriggers()
    } catch (error) {
      console.error('切换规则状态失败', error)
      appendHistory({
        triggerId: trigger.id,
        triggerName: trigger.name,
        action: 'toggle',
        result: 'failed',
        message: '状态切换失败'
      })
      message.error('状态切换失败')
    }
  }

  const openTestModal = (trigger: WorkflowTrigger) => {
    const condition = parseTriggerCondition(trigger.triggerCondition)
    setTestingTrigger(trigger)
    setTestPayload(
      JSON.stringify(
        condition?.column
          ? {
              [condition.column]: condition.value
            }
          : {
              sample: 'value'
            },
        null,
        2
      )
    )
    setTestModalOpen(true)
  }

  const handleRunTest = async () => {
    if (!testingTrigger) {
      return
    }

    let payload: Record<string, unknown> | undefined
    try {
      payload = testPayload.trim() ? (JSON.parse(testPayload) as Record<string, unknown>) : undefined
    } catch {
      message.error('测试数据不是合法 JSON')
      return
    }

    setTestLoading(true)
    try {
      const result = await workflowTriggerApi.test(testingTrigger.id, payload)
      appendHistory({
        triggerId: testingTrigger.id,
        triggerName: testingTrigger.name,
        action: 'test',
        result: result.triggered ? 'success' : 'failed',
        message: result.message ?? (result.triggered ? '命中触发条件' : '未命中触发条件')
      })
      message.success(result.message ?? '测试完成')
      setTestModalOpen(false)
    } catch (error) {
      console.error('测试触发规则失败', error)
      appendHistory({
        triggerId: testingTrigger.id,
        triggerName: testingTrigger.name,
        action: 'test',
        result: 'failed',
        message: '测试执行失败'
      })
      message.error('测试触发规则失败')
    } finally {
      setTestLoading(false)
    }
  }

  const workflowNameMap = workflows.reduce<Record<number, string>>((acc, workflow) => {
    if (workflow.id) {
      acc[workflow.id] = workflow.name
    }
    return acc
  }, {})

  const columns: ColumnsType<WorkflowTrigger> = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      render: (_value, record) => (
        <Space direction="vertical" size={2}>
          <Text strong>{record.name}</Text>
          <Text type="secondary">{record.description || '暂无说明'}</Text>
        </Space>
      )
    },
    {
      title: '来源表',
      dataIndex: 'sourceTable',
      key: 'sourceTable',
      width: 160
    },
    {
      title: '触发条件',
      dataIndex: 'triggerCondition',
      key: 'triggerCondition',
      render: (value: string | undefined) => (
        <Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 2 }}>
          {formatTriggerCondition(value)}
        </Paragraph>
      )
    },
    {
      title: '目标工作流',
      dataIndex: 'targetWorkflowId',
      key: 'targetWorkflowId',
      width: 180,
      render: (value: number | undefined) => workflowNameMap[value ?? 0] || value || '未绑定'
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 120,
      render: (value: boolean | undefined, record) => (
        <Switch checked={value ?? false} onChange={(checked) => void handleToggle(record, checked)} />
      )
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (value: string | undefined, record) => formatDateTime(value || record.createdAt)
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_value, record) => (
        <Space wrap>
          <Button size="small" onClick={() => openEditDrawer(record)}>
            编辑
          </Button>
          <Button size="small" onClick={() => openTestModal(record)}>
            测试
          </Button>
          <Popconfirm title="确认删除这条触发规则？" onConfirm={() => void handleDelete(record)}>
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  const historyColumns: ColumnsType<TriggerHistoryItem> = [
    {
      title: '规则',
      dataIndex: 'triggerName',
      key: 'triggerName'
    },
    {
      title: '动作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      render: (value: TriggerHistoryItem['action']) => {
        const labelMap: Record<TriggerHistoryItem['action'], string> = {
          create: '创建',
          update: '更新',
          delete: '删除',
          toggle: '状态切换',
          test: '测试'
        }
        return <Tag>{labelMap[value]}</Tag>
      }
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      width: 120,
      render: (value: TriggerHistoryItem['result']) => (
        <Tag color={value === 'success' ? 'green' : 'red'}>{value === 'success' ? '成功' : '失败'}</Tag>
      )
    },
    {
      title: '说明',
      dataIndex: 'message',
      key: 'message'
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (value: string) => formatDateTime(value)
    }
  ]

  const enabledCount = triggers.filter((item) => item.enabled).length
  const sourceTableCount = new Set(
    triggers.map((item) => item.sourceTable).filter((item): item is string => Boolean(item))
  ).size

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card
          title={
            <Space>
              <ThunderboltOutlined />
              <span>自动化触发管理</span>
            </Space>
          }
          extra={
            <Space>
              <Button onClick={() => void loadTriggers()} loading={loading}>
                刷新列表
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateDrawer}>
                新建触发规则
              </Button>
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="规则总数" value={pagination.total} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="启用规则" value={enabledCount} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="来源表数量" value={sourceTableCount} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card size="small">
                <Statistic title="最近历史记录" value={history.length} prefix={<HistoryOutlined />} />
              </Card>
            </Col>
          </Row>
        </Card>

        <Card title="触发规则列表" loading={loading}>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={triggers}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: (current, pageSize) => {
                void loadTriggers(current, pageSize)
              }
            }}
          />
        </Card>

        <Card title="最近触发 / 测试历史">
          <Table
            rowKey="id"
            columns={historyColumns}
            dataSource={history}
            pagination={{ pageSize: 6 }}
            locale={{ emptyText: '暂无历史记录，创建或测试规则后会出现在这里' }}
          />
        </Card>
      </Space>

      <Drawer
        title={editingTrigger?.id ? '编辑触发规则' : '新建触发规则'}
        width={520}
        open={drawerOpen}
        onClose={closeDrawer}
        destroyOnClose
        extra={
          <Space>
            <Button onClick={closeDrawer}>取消</Button>
            <Button type="primary" onClick={() => form.submit()} loading={submitting}>
              保存
            </Button>
          </Space>
        }
      >
        <Form<TriggerFormValues>
          form={form}
          layout="vertical"
          initialValues={{ enabled: true, conditionOperator: 'eq' }}
          onFinish={(values) => void handleSubmit(values)}
        >
          <Form.Item
            name="name"
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="例如：高优先级工单自动审批" />
          </Form.Item>

          <Form.Item name="description" label="规则描述">
            <TextArea rows={3} placeholder="补充说明触发规则用途和适用场景" />
          </Form.Item>

          <Form.Item
            name="sourceTable"
            label="来源表"
            rules={[{ required: true, message: '请输入来源表' }]}
          >
            <Input placeholder="例如：sys_ticket" />
          </Form.Item>

          <Form.Item name="targetWorkflowId" label="目标工作流">
            <Select
              allowClear
              placeholder="请选择要触发的工作流"
              options={workflows.map((workflow) => ({
                label: workflow.name,
                value: workflow.id
              }))}
            />
          </Form.Item>

          <Row gutter={12}>
            <Col span={10}>
              <Form.Item name="conditionColumn" label="条件字段">
                <Input placeholder="例如：status" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="conditionOperator" label="比较符">
                <Select options={OPERATOR_OPTIONS} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="conditionValue" label="条件值">
                <Input placeholder="例如：approved" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="enabled" label="立即启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Drawer>

      <Modal
        title={testingTrigger ? `测试规则：${testingTrigger.name}` : '测试规则'}
        open={testModalOpen}
        onCancel={() => setTestModalOpen(false)}
        onOk={() => void handleRunTest()}
        confirmLoading={testLoading}
        okText="执行测试"
        width={680}
      >
        <Space direction="vertical" size={12} style={{ display: 'flex' }}>
          <Text type="secondary">
            输入一条模拟行数据，系统会调用测试接口判断该规则是否满足触发条件。
          </Text>
          <TextArea
            rows={12}
            value={testPayload}
            onChange={(event) => setTestPayload(event.target.value)}
            spellCheck={false}
          />
        </Space>
      </Modal>
    </div>
  )
}
