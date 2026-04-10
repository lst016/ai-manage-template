import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Modal, Form, Input, Select, Switch, Popconfirm, message, Drawer, Statistic, Row, Col } from 'antd'
import { PlusOutlined, ReloadOutlined, BarChartOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { ColumnsType } from 'antd/es/table'
import FlagToggle from '../../components/feature-flag/FlagToggle'
import {
  getFeatureFlags,
  createFeatureFlag,
  deleteFeatureFlag,
  FeatureFlag,
  FlagStatus,
  TargetingType
} from '../../api/featureFlag'

const statusColors: Record<FlagStatus, string> = {
  active: 'success',
  inactive: 'default',
  archived: 'warning'
}

const statusLabels: Record<FlagStatus, string> = {
  active: '启用',
  inactive: '禁用',
  archived: '归档'
}

const targetingLabels: Record<TargetingType, string> = {
  all: '全部用户',
  percentage: '百分比',
  user_list: '用户列表',
  rules: '规则匹配'
}

export default function FeatureFlagPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<FeatureFlag[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [historyVisible, setHistoryVisible] = useState(false)
  const [selectedKey, setSelectedKey] = useState<string>('')
  const [filters, setFilters] = useState<{
    status?: FlagStatus
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 10 })
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getFeatureFlags(filters)
      setData(res.items)
      setTotal(res.total)
    } catch (e) {
      message.error('获取开关列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleCreate = async () => {
    try {
      const values = await form.validateFields()
      await createFeatureFlag(values)
      message.success('创建成功')
      setModalVisible(false)
      form.resetFields()
      fetchData()
    } catch (e) {
      message.error('创建失败')
    }
  }

  const handleDelete = async (key: string) => {
    try {
      await deleteFeatureFlag(key)
      message.success('删除成功')
      fetchData()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleViewAnalytics = (key: string) => {
    navigate(`/feature-flag/analytics/${key}`)
  }

  const handleViewHistory = (key: string) => {
    setSelectedKey(key)
    setHistoryVisible(true)
  }

  const columns: ColumnsType<FeatureFlag> = [
    {
      title: '开关名称',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <Space direction="vertical" size="small">
          <a onClick={() => navigate(`/feature-flag/${record.key}`)}>{name}</a>
          <Text type="secondary" style={{ fontSize: 12 }}>key: {record.key}</Text>
        </Space>
      )
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: FlagStatus) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      )
    },
    {
      title: '灰度策略',
      dataIndex: 'targetingType',
      key: 'targetingType',
      width: 100,
      render: (type: TargetingType) => targetingLabels[type]
    },
    {
      title: '默认值',
      dataIndex: 'defaultValue',
      key: 'defaultValue',
      width: 80,
      render: (val: boolean) => (val ? '启用' : '禁用')
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 60,
      render: (v) => v || 1
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space size="small">
          <FlagToggle
            flag={record}
            onEdit={() => navigate(`/feature-flag/${record.key}`)}
            onDelete={() => handleDelete(record.key)}
            onViewHistory={() => handleViewHistory(record.key)}
          />
          <Button
            type="link"
            size="small"
            icon={<BarChartOutlined />}
            onClick={() => handleViewAnalytics(record.key)}
          />
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总开关数" value={total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="启用中"
              value={data.filter((f) => f.status === 'active').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="禁用中"
              value={data.filter((f) => f.status === 'inactive').length}
              valueStyle={{ color: '#8c8c8c' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="归档"
              value={data.filter((f) => f.status === 'archived').length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="功能开关"
        extra={
          <Space>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: 100 }}
              onChange={(v) => setFilters({ ...filters, status: v, page: 1 })}
              options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
              创建开关
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters({ ...filters, page, pageSize })
          }}
        />
      </Card>

      <Modal
        title="创建功能开关"
        open={modalVisible}
        onOk={handleCreate}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="开关名称"
            rules={[{ required: true, message: '请输入开关名称' }]}
          >
            <Input placeholder="请输入开关名称" />
          </Form.Item>

          <Form.Item
            name="key"
            label="开关 Key"
            rules={[
              { required: true, message: '请输入开关 Key' },
              { pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: 'Key 必须以字母开头，只包含字母、数字和下划线' }
            ]}
          >
            <Input placeholder="如: new_checkout_flow" />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={2} placeholder="请输入描述" />
          </Form.Item>

          <Form.Item
            name="targetingType"
            label="灰度策略"
            initialValue="all"
          >
            <Select
              options={Object.entries(targetingLabels).map(([value, label]) => ({ value, label }))}
            />
          </Form.Item>

          <Form.Item
            name="defaultValue"
            label="默认值"
            initialValue={false}
          >
            <Select
              options={[
                { value: true, label: '启用' },
                { value: false, label: '禁用' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="rolloutPercentage"
            label="灰度百分比"
            initialValue={100}
          >
            <Input type="number" min={0} max={100} placeholder="0-100" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
