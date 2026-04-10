import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Form, Input, Button, Space, Typography, Spin, message, Select, Tag, Divider, Switch, Popconfirm, Table } from 'antd'
import { ArrowLeftOutlined, SaveOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import TargetEditor from '../../components/feature-flag/TargetEditor'
import {
  getFeatureFlag,
  updateFeatureFlag,
  deleteFeatureFlag,
  FeatureFlag,
  FlagRule,
  FlagTarget
} from '../../api/featureFlag'

const { Title, Text } = Typography

const statusOptions = [
  { value: 'active', label: '启用' },
  { value: 'inactive', label: '禁用' },
  { value: 'archived', label: '归档' }
]

const targetingLabels: Record<string, string> = {
  all: '全部用户',
  percentage: '百分比',
  user_list: '用户列表',
  rules: '规则匹配'
}

export default function FlagDetailPage() {
  const { key } = useParams<{ key: string }>()
  const navigate = useNavigate()
  const [flag, setFlag] = useState<FeatureFlag | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [rules, setRules] = useState<FlagRule[]>([])
  const [targets, setTargets] = useState<FlagTarget[]>([])
  const [form] = Form.useForm()

  const fetchData = async () => {
    if (!key) return
    setLoading(true)
    try {
      const data = await getFeatureFlag(key)
      setFlag(data)
      setRules(data.rules || [])
      setTargets(data.targetUserIds?.map((id, idx) => ({
        id: idx,
        flagId: data.id!,
        flagKey: data.key,
        targetType: 'user' as const,
        targetValue: String(id),
        include: true
      })) || [])
      form.setFieldsValue(data)
    } catch (e) {
      message.error('获取开关详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [key])

  const handleSave = async () => {
    if (!flag) return
    setSaving(true)
    try {
      const values = await form.validateFields()
      await updateFeatureFlag(flag.key || '', {
        ...values,
        rules,
        targetUserIds: targets.map((t) => Number(t.targetValue))
      })
      message.success('保存成功')
      fetchData()
    } catch (e) {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!flag) return
    try {
      await deleteFeatureFlag(flag.key || '')
      message.success('删除成功')
      navigate('/feature-flag')
    } catch (e) {
      message.error('删除失败')
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    )
  }

  if (!flag) {
    return (
      <Card>
        <Text>开关不存在</Text>
      </Card>
    )
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/feature-flag')}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>{flag.name}</Title>
          <Tag>{flag.key}</Tag>
          <Tag color={flag.status === 'active' ? 'success' : 'default'}>
            {statusOptions.find((s) => s.value === flag.status)?.label}
          </Tag>
        </Space>
        <Space>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>
            保存
          </Button>
          <Popconfirm
            title="确定删除此开关？"
            onConfirm={handleDelete}
          >
            <Button danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      </Card>

      <Card title="基本信息" style={{ marginBottom: 16 }}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="开关名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Space style={{ width: '100%' }} size="middle">
            <Form.Item name="targetingType" label="灰度策略" style={{ flex: 1 }}>
              <Select options={Object.entries(targetingLabels).map(([value, label]) => ({ value, label }))} />
            </Form.Item>

            <Form.Item name="defaultValue" label="默认值" style={{ flex: 1 }}>
              <Select options={[
                { value: true, label: '启用' },
                { value: false, label: '禁用' }
              ]} />
            </Form.Item>

            <Form.Item name="rolloutPercentage" label="灰度百分比" style={{ flex: 1 }}>
              <Input type="number" min={0} max={100} />
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <TargetEditor
        flagKey={flag.key || ''}
        rules={rules}
        targets={targets}
        onRulesChange={setRules}
        onTargetsChange={setTargets}
      />

      <Card title="标签" style={{ marginTop: 16 }}>
        <Form.Item name="tags">
          <Select mode="tags" placeholder="添加标签" />
        </Form.Item>
      </Card>
    </div>
  )
}
