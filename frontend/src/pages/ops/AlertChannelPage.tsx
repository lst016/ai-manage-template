import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Modal, Form, Input, Select, Switch, Popconfirm, message, Drawer } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, ExperimentOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  getAlertChannels,
  createAlertChannel,
  updateAlertChannel,
  deleteAlertChannel,
  testAlertChannel,
  AlertChannel,
  ChannelType
} from '../../api/alert'

const channelTypeOptions = [
  { value: 'email', label: 'Email', color: 'blue' },
  { value: 'sms', label: 'SMS', color: 'green' },
  { value: 'webhook', label: 'Webhook', color: 'purple' },
  { value: 'dingtalk', label: '钉钉', color: 'cyan' },
  { value: 'wecom', label: '企业微信', color: 'lime' },
  { value: 'feishu', label: '飞书', color: 'orange' }
]

export default function AlertChannelPage() {
  const [data, setData] = useState<AlertChannel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingChannel, setEditingChannel] = useState<AlertChannel | null>(null)
  const [testingId, setTestingId] = useState<number | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getAlertChannels()
      setData(res)
    } catch (e) {
      message.error('获取告警渠道失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = () => {
    setEditingChannel(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: AlertChannel) => {
    setEditingChannel(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteAlertChannel(id)
      message.success('删除成功')
      fetchData()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleTest = async (id: number) => {
    setTestingId(id)
    try {
      const res = await testAlertChannel(id)
      if (res.success) {
        message.success('测试消息发送成功')
      } else {
        message.error('测试消息发送失败: ' + res.message)
      }
    } catch (e) {
      message.error('测试失败')
    } finally {
      setTestingId(null)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingChannel?.id) {
        await updateAlertChannel(editingChannel.id, values)
        message.success('更新成功')
      } else {
        await createAlertChannel(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (e) {
      message.error('保存失败')
    }
  }

  const getTypeConfig = (type: ChannelType) => {
    return channelTypeOptions.find((t) => t.value === type) || channelTypeOptions[0]
  }

  const renderConfigFields = () => {
    const type = form.getFieldValue('type')
    if (type === 'email') {
      return (
        <>
          <Form.Item name={['config', 'recipients']} label="收件人">
            <Input.TextArea rows={2} placeholder="多个邮箱用逗号分隔" />
          </Form.Item>
          <Form.Item name={['config', 'smtpHost']} label="SMTP 服务器">
            <Input placeholder="smtp.example.com" />
          </Form.Item>
        </>
      )
    }
    if (type === 'webhook') {
      return (
        <>
          <Form.Item name={['config', 'url']} label="Webhook URL">
            <Input placeholder="https://example.com/webhook" />
          </Form.Item>
          <Form.Item name={['config', 'method']} label="请求方法" initialValue="POST">
            <Select options={[{ value: 'POST' }, { value: 'PUT' }]} />
          </Form.Item>
        </>
      )
    }
    if (type === 'dingtalk' || type === 'wecom' || type === 'feishu') {
      return (
        <>
          <Form.Item name={['config', 'webhookUrl']} label="Webhook 地址">
            <Input.TextArea rows={2} placeholder="请输入 webhook 地址" />
          </Form.Item>
          <Form.Item name={['config', 'secret']} label="密钥">
            <Input.Password placeholder="可选" />
          </Form.Item>
        </>
      )
    }
    if (type === 'sms') {
      return (
        <>
          <Form.Item name={['config', 'provider']} label="短信服务商">
            <Input placeholder="aliyun, twilio, etc." />
          </Form.Item>
          <Form.Item name={['config', 'recipients']} label="手机号">
            <Input.TextArea rows={2} placeholder="多个手机号用逗号分隔" />
          </Form.Item>
        </>
      )
    }
    return null
  }

  const columns: ColumnsType<AlertChannel> = [
    {
      title: '渠道名称',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <Space>
          <span>{name}</span>
          {record.isDefault && <Tag color="blue">默认</Tag>}
        </Space>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: ChannelType) => {
        const config = getTypeConfig(type)
        return <Tag color={config.color}>{config.label}</Tag>
      }
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => <Switch checked={status === 1} disabled size="small" />
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<ExperimentOutlined />}
            loading={testingId === record.id}
            onClick={() => handleTest(record.id!)}
          >
            测试
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此渠道？"
            onConfirm={() => handleDelete(record.id!)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Card
        title="告警渠道管理"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              创建渠道
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
        />
      </Card>

      <Modal
        title={editingChannel ? '编辑告警渠道' : '创建告警渠道'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="渠道名称"
            rules={[{ required: true, message: '请输入渠道名称' }]}
          >
            <Input placeholder="请输入渠道名称" />
          </Form.Item>

          <Form.Item
            name="type"
            label="渠道类型"
            rules={[{ required: true, message: '请选择渠道类型' }]}
          >
            <Select
              options={channelTypeOptions}
              placeholder="选择渠道类型"
              onChange={() => form.resetFields(['config'])}
            />
          </Form.Item>

          {renderConfigFields()}

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="请输入描述" />
          </Form.Item>

          <Form.Item name="isDefault" label="设为默认渠道" valuePropName="checked" initialValue={false}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
