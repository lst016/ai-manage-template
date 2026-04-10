import {useEffect, useState} from 'react'
import {Button, Card, Form, Input, InputNumber, Modal, Popconfirm, Space, Switch, Table, message} from 'antd'
import {PlusOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {useNavigate} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import FlagToggle from '@/components/feature-flag/FlagToggle'
import {
  createFeatureFlag,
  deleteFeatureFlag,
  listFeatureFlags,
  toggleFeatureFlag,
  updateFeatureFlag,
} from '@/api/featureFlag'
import type {FeatureFlag} from '@/api/featureFlag'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/feature-flags',
  title: 'Feature Flag',
  parent: 'ops',
  isMenu: true,
})

export default function FeatureFlagPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [togglingKey, setTogglingKey] = useState<string | null>(null)
  const [flags, setFlags] = useState<FeatureFlag[]>([])
  const [editingFlag, setEditingFlag] = useState<FeatureFlag | null>(null)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<FeatureFlag>()

  const fetchData = async () => {
    setLoading(true)
    try {
      setFlags(await listFeatureFlags())
    } catch {
      message.error('加载 Feature Flag 失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreate = () => {
    setEditingFlag(null)
    form.resetFields()
    form.setFieldsValue({flagType: 'BOOLEAN', defaultValue: 'false', enabled: true, rolloutPercentage: 0, environment: 'PRODUCTION'})
    setOpen(true)
  }

  const handleEdit = (record: FeatureFlag) => {
    setEditingFlag(record)
    form.setFieldsValue(record)
    setOpen(true)
  }

  const handleSubmit = async (values: FeatureFlag) => {
    setSaving(true)
    try {
      if (editingFlag?.flagKey) {
        await updateFeatureFlag(editingFlag.flagKey, {...editingFlag, ...values})
      } else {
        await createFeatureFlag(values)
      }
      message.success('Feature Flag 已保存')
      setOpen(false)
      fetchData()
    } catch {
      message.error('保存 Feature Flag 失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: ColumnsType<FeatureFlag> = [
    {title: 'Key', dataIndex: 'flagKey', key: 'flagKey', width: 200},
    {title: '名称', dataIndex: 'flagName', key: 'flagName'},
    {title: '类型', dataIndex: 'flagType', key: 'flagType', width: 120},
    {title: '默认值', dataIndex: 'defaultValue', key: 'defaultValue', width: 100},
    {title: '灰度比例', dataIndex: 'rolloutPercentage', key: 'rolloutPercentage', width: 100, render: (value: number | null | undefined) => `${value ?? 0}%`},
    {title: '环境', dataIndex: 'environment', key: 'environment', width: 120},
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 160,
      render: (enabled: boolean | undefined, record) => (
        <FlagToggle
          checked={enabled}
          loading={togglingKey === record.flagKey}
          onChange={async (checked) => {
            if (!record.flagKey) return
            setTogglingKey(record.flagKey)
            try {
              await toggleFeatureFlag(record.flagKey, checked)
              fetchData()
            } finally {
              setTogglingKey(null)
            }
          }}
        />
      ),
    },
    {title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/ops/feature-flags/detail?flagKey=${encodeURIComponent(record.flagKey)}`)}>详情</Button>
          <Button type="link" size="small" onClick={() => navigate(`/ops/feature-flags/analytics?flagKey=${encodeURIComponent(record.flagKey)}`)}>分析</Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该 Flag？" onConfirm={() => deleteFeatureFlag(record.flagKey).then(fetchData)}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="Feature Flag 管理"
      extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增 Flag</Button>
        </Space>
      }
    >
      <Table rowKey="flagKey" columns={columns} dataSource={flags} loading={loading} />

      <Modal
        title={editingFlag ? '编辑 Feature Flag' : '新建 Feature Flag'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={760}
      >
        <Form<FeatureFlag> form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="flagKey" label="Flag Key" rules={[{required: true, message: '请输入 Flag Key'}]}>
              <Input disabled={!!editingFlag} />
            </Form.Item>
            <Form.Item name="flagName" label="名称" rules={[{required: true, message: '请输入名称'}]}>
              <Input />
            </Form.Item>
            <Form.Item name="flagType" label="类型">
              <Input placeholder="BOOLEAN" />
            </Form.Item>
            <Form.Item name="defaultValue" label="默认值">
              <Input placeholder="false / true / treatment" />
            </Form.Item>
            <Form.Item name="rolloutPercentage" label="灰度比例">
              <InputNumber style={{width: '100%'}} min={0} max={100} />
            </Form.Item>
            <Form.Item name="environment" label="环境">
              <Input placeholder="PRODUCTION" />
            </Form.Item>
          </div>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="tags" label="标签(逗号分隔)"><Input /></Form.Item>
          <Form.Item name="metadata" label="元数据(JSON 字符串)"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
