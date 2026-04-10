import {useEffect, useState} from 'react'
import {Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Switch, Table, message} from 'antd'
import {PlusOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import AlertBadge from '@/components/observability/AlertBadge'
import {listMetricDefinitions} from '@/api/observability'
import {
  createAlertRule,
  deleteAlertRule,
  listAlertChannels,
  listAlertRules,
  toggleAlertRule,
  updateAlertRule,
} from '@/api/alert'
import type {AlertRule} from '@/api/alert'
import {formatDateTime, joinCommaSeparated, parseCommaSeparated} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/alert-rules',
  title: '告警规则',
  parent: 'ops',
  isMenu: true,
})

const severityOptions = [
  {label: 'CRITICAL', value: 'CRITICAL'},
  {label: 'HIGH', value: 'HIGH'},
  {label: 'MEDIUM', value: 'MEDIUM'},
  {label: 'LOW', value: 'LOW'},
  {label: 'INFO', value: 'INFO'},
]

const operatorOptions = [
  {label: '>', value: '>'},
  {label: '>=', value: '>='},
  {label: '<', value: '<'},
  {label: '<=', value: '<='},
  {label: '==', value: '=='},
  {label: '!=', value: '!='},
  {label: 'range', value: 'range'},
]

interface AlertRuleFormValues extends Omit<AlertRule, 'channels'> {
  channelsList?: string[]
}

export default function AlertRulePage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [rules, setRules] = useState<AlertRule[]>([])
  const [metricOptions, setMetricOptions] = useState<{label: string; value: string}[]>([])
  const [channelOptions, setChannelOptions] = useState<{label: string; value: string}[]>([])
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null)
  const [form] = Form.useForm<AlertRuleFormValues>()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [ruleList, metrics, channels] = await Promise.all([
        listAlertRules(),
        listMetricDefinitions(),
        listAlertChannels(),
      ])
      setRules(ruleList)
      setMetricOptions(metrics.map((item) => ({label: `${item.metricName} (${item.metricKey})`, value: item.metricKey})))
      setChannelOptions(channels.map((item) => ({label: item.channelName, value: item.channelName})))
    } catch {
      message.error('加载告警规则失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreate = () => {
    setEditingRule(null)
    form.resetFields()
    form.setFieldsValue({enabled: true, severity: 'MEDIUM', operator: '>', conditionType: 'THRESHOLD'})
    setOpen(true)
  }

  const handleEdit = (record: AlertRule) => {
    setEditingRule(record)
    form.setFieldsValue({...record, channelsList: parseCommaSeparated(record.channels)})
    setOpen(true)
  }

  const handleSubmit = async (values: AlertRuleFormValues) => {
    setSaving(true)
    try {
      const payload: AlertRule = {
        ...values,
        channels: joinCommaSeparated(values.channelsList ?? []),
      }
      if (editingRule?.id) {
        await updateAlertRule(editingRule.id, payload)
      } else {
        await createAlertRule(payload)
      }
      message.success('告警规则已保存')
      setOpen(false)
      fetchData()
    } catch {
      message.error('保存告警规则失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: ColumnsType<AlertRule> = [
    {title: '规则名称', dataIndex: 'ruleName', key: 'ruleName'},
    {title: '规则键', dataIndex: 'ruleKey', key: 'ruleKey', width: 180},
    {title: '指标键', dataIndex: 'metricKey', key: 'metricKey', width: 180},
    {
      title: '阈值',
      key: 'threshold',
      width: 180,
      render: (_, record) => record.operator === 'range'
        ? `${record.thresholdMin ?? '-'} ~ ${record.thresholdMax ?? '-'}`
        : `${record.operator} ${record.thresholdValue ?? '-'}`,
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 110,
      render: (severity: string) => <AlertBadge severity={severity} size="small" />,
    },
    {
      title: '启用',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 90,
      render: (enabled: boolean | undefined, record) => (
        <Switch checked={enabled} onChange={(checked) => record.id ? toggleAlertRule(record.id, checked).then(fetchData) : undefined} />
      ),
    },
    {title: '渠道', dataIndex: 'channels', key: 'channels'},
    {title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该规则？" onConfirm={() => record.id ? deleteAlertRule(record.id).then(fetchData) : Promise.resolve()}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="告警规则管理"
      extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增规则</Button>
        </Space>
      }
    >
      <Table rowKey="id" columns={columns} dataSource={rules} loading={loading} />

      <Modal
        title={editingRule ? '编辑告警规则' : '新建告警规则'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={720}
      >
        <Form<AlertRuleFormValues> form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="ruleName" label="规则名称" rules={[{required: true, message: '请输入规则名称'}]}>
              <Input />
            </Form.Item>
            <Form.Item name="ruleKey" label="规则键" rules={[{required: true, message: '请输入规则键'}]}>
              <Input />
            </Form.Item>
            <Form.Item name="metricKey" label="指标键" rules={[{required: true, message: '请选择指标'}]}>
              <Select showSearch options={metricOptions} optionFilterProp="label" />
            </Form.Item>
            <Form.Item name="severity" label="严重级别" rules={[{required: true, message: '请选择严重级别'}]}>
              <Select options={severityOptions} />
            </Form.Item>
            <Form.Item name="conditionType" label="条件类型">
              <Input placeholder="THRESHOLD" />
            </Form.Item>
            <Form.Item name="operator" label="运算符" rules={[{required: true, message: '请选择运算符'}]}>
              <Select options={operatorOptions} />
            </Form.Item>
            <Form.Item name="thresholdValue" label="阈值">
              <InputNumber style={{width: '100%'}} />
            </Form.Item>
            <Form.Item name="thresholdMin" label="最小值">
              <InputNumber style={{width: '100%'}} />
            </Form.Item>
            <Form.Item name="thresholdMax" label="最大值">
              <InputNumber style={{width: '100%'}} />
            </Form.Item>
            <Form.Item name="evaluationInterval" label="评估间隔(秒)">
              <InputNumber style={{width: '100%'}} min={1} />
            </Form.Item>
            <Form.Item name="consecutiveCount" label="连续命中次数">
              <InputNumber style={{width: '100%'}} min={1} />
            </Form.Item>
            <Form.Item name="checkWindow" label="检查窗口(秒)">
              <InputNumber style={{width: '100%'}} min={1} />
            </Form.Item>
          </div>

          <Form.Item name="channelsList" label="通知渠道">
            <Select mode="multiple" options={channelOptions} />
          </Form.Item>
          <Form.Item name="labels" label="标签(JSON 字符串)">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
