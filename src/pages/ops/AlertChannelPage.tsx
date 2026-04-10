import {useEffect, useState} from 'react'
import {Button, Card, Form, Input, Modal, Popconfirm, Select, Space, Switch, Table, message} from 'antd'
import {ExperimentOutlined, PlusOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import {
  createAlertChannel,
  deleteAlertChannel,
  listAlertChannels,
  testAlertChannel,
  toggleAlertChannel,
  updateAlertChannel,
} from '@/api/alert'
import type {AlertChannel} from '@/api/alert'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/alert-channels',
  title: '告警渠道',
  parent: 'ops',
  isMenu: true,
})

const channelOptions = [
  {label: 'WEBHOOK', value: 'WEBHOOK'},
  {label: 'EMAIL', value: 'EMAIL'},
  {label: 'DINGTALK', value: 'DINGTALK'},
  {label: 'WEWORK', value: 'WEWORK'},
]

interface AlertChannelFormValues extends AlertChannel {
  configText?: string
}

export default function AlertChannelPage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testingId, setTestingId] = useState<number | null>(null)
  const [channels, setChannels] = useState<AlertChannel[]>([])
  const [editingChannel, setEditingChannel] = useState<AlertChannel | null>(null)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<AlertChannelFormValues>()

  const fetchData = async () => {
    setLoading(true)
    try {
      setChannels(await listAlertChannels())
    } catch {
      message.error('加载告警渠道失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreate = () => {
    setEditingChannel(null)
    form.resetFields()
    form.setFieldsValue({enabled: true, channelType: 'WEBHOOK', configText: '{\n  "url": "https://example.com/webhook"\n}'} )
    setOpen(true)
  }

  const handleEdit = (record: AlertChannel) => {
    setEditingChannel(record)
    form.setFieldsValue({...record, configText: record.config || '{\n  \n}'})
    setOpen(true)
  }

  const handleSubmit = async (values: AlertChannelFormValues) => {
    setSaving(true)
    try {
      const payload: AlertChannel = {
        ...values,
        config: values.configText,
      }
      if (editingChannel?.id) {
        await updateAlertChannel(editingChannel.id, payload)
      } else {
        await createAlertChannel(payload)
      }
      message.success('告警渠道已保存')
      setOpen(false)
      fetchData()
    } catch {
      message.error('保存告警渠道失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: ColumnsType<AlertChannel> = [
    {title: '渠道名称', dataIndex: 'channelName', key: 'channelName'},
    {title: '类型', dataIndex: 'channelType', key: 'channelType', width: 120},
    {
      title: '启用',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 90,
      render: (enabled: boolean | undefined, record) => (
        <Switch checked={enabled} onChange={(checked) => record.id ? toggleAlertChannel(record.id, checked).then(fetchData) : undefined} />
      ),
    },
    {
      title: '默认渠道',
      dataIndex: 'isDefault',
      key: 'isDefault',
      width: 100,
      render: (value: boolean | undefined) => <Switch checked={value} disabled size="small" />,
    },
    {title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 180, render: (value: string) => formatDateTime(value)},
    {title: '描述', dataIndex: 'description', key: 'description'},
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<ExperimentOutlined />}
            loading={testingId === record.id}
            onClick={async () => {
              if (!record.id) return
              setTestingId(record.id)
              try {
                const result = await testAlertChannel(record.id)
                message.success(result.message)
              } catch {
                message.error('测试渠道失败')
              } finally {
                setTestingId(null)
              }
            }}
          >
            测试
          </Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该渠道？" onConfirm={() => record.id ? deleteAlertChannel(record.id).then(fetchData) : Promise.resolve()}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="告警渠道管理"
      extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增渠道</Button>
        </Space>
      }
    >
      <Table rowKey="id" columns={columns} dataSource={channels} loading={loading} />

      <Modal
        title={editingChannel ? '编辑告警渠道' : '新建告警渠道'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={720}
      >
        <Form<AlertChannelFormValues> form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="channelName" label="渠道名称" rules={[{required: true, message: '请输入渠道名称'}]}>
              <Input />
            </Form.Item>
            <Form.Item name="channelType" label="渠道类型" rules={[{required: true, message: '请选择渠道类型'}]}>
              <Select options={channelOptions} />
            </Form.Item>
          </div>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="configText" label="配置(JSON 字符串)" rules={[{required: true, message: '请输入配置 JSON'}]}>
            <Input.TextArea rows={8} />
          </Form.Item>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="enabled" label="启用" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="isDefault" label="默认渠道" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  )
}
