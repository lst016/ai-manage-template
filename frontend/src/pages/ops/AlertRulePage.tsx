import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Modal, Form, Input, Select, InputNumber, Switch, Popconfirm, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import AlertBadge from '../../components/observability/AlertBadge'
import {
  getAlertRules,
  createAlertRule,
  updateAlertRule,
  deleteAlertRule,
  toggleAlertRule,
  AlertRule,
  AlertSeverity
} from '../../api/alert'

const severityOptions = [
  { value: 'critical', label: '严重', color: 'red' },
  { value: 'high', label: '高', color: 'orange' },
  { value: 'medium', label: '中', color: 'gold' },
  { value: 'low', label: '低', color: 'green' },
  { value: 'info', label: '信息', color: 'blue' }
]

const conditionOptions = [
  { value: 'gt', label: '大于 (>)' },
  { value: 'lt', label: '小于 (<)' },
  { value: 'gte', label: '大于等于 (>=)' },
  { value: 'lte', label: '小于等于 (<=)' },
  { value: 'eq', label: '等于 (=)' },
  { value: 'neq', label: '不等于 (!=)' },
  { value: 'between', label: '范围内' }
]

export default function AlertRulePage() {
  const [data, setData] = useState<AlertRule[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getAlertRules()
      setData(res)
    } catch (e) {
      message.error('获取告警规则失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = () => {
    setEditingRule(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: AlertRule) => {
    setEditingRule(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteAlertRule(id)
      message.success('删除成功')
      fetchData()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleToggle = async (id: number) => {
    try {
      await toggleAlertRule(id)
      message.success('状态切换成功')
      fetchData()
    } catch (e) {
      message.error('状态切换失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRule?.id) {
        await updateAlertRule(editingRule.id, values)
        message.success('更新成功')
      } else {
        await createAlertRule(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (e) {
      message.error('保存失败')
    }
  }

  const columns: ColumnsType<AlertRule> = [
    { title: '规则名称', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: '指标键', dataIndex: 'metricKey', key: 'metricKey', ellipsis: true },
    {
      title: '条件',
      dataIndex: 'condition',
      key: 'condition',
      width: 150,
      render: (condition, record) => (
        <span>
          {conditionOptions.find((c) => c.value === condition)?.label || condition}{' '}
          {record.threshold}
        </span>
      )
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity: AlertSeverity) => (
        <AlertBadge severity={severity} size="small" />
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Switch
          checked={status === 'active'}
          onChange={() => {}}
          checkedChildren="启"
          unCheckedChildren="停"
          size="small"
          onClick={() => {}}
        />
      )
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此规则？"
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
        title="告警规则管理"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              创建规则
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
        title={editingRule ? '编辑告警规则' : '创建告警规则'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="请输入规则名称" />
          </Form.Item>

          <Form.Item
            name="metricKey"
            label="指标键"
            rules={[{ required: true, message: '请输入指标键' }]}
          >
            <Input placeholder="如: system.cpu.usage" />
          </Form.Item>

          <Space style={{ width: '100%' }} size="middle">
            <Form.Item
              name="condition"
              label="条件"
              rules={[{ required: true, message: '请选择条件' }]}
              style={{ flex: 1 }}
            >
              <Select options={conditionOptions} placeholder="选择条件" />
            </Form.Item>

            <Form.Item
              name="threshold"
              label="阈值"
              rules={[{ required: true, message: '请输入阈值' }]}
              style={{ flex: 1 }}
            >
              <InputNumber style={{ width: '100%' }} placeholder="阈值" />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size="middle">
            <Form.Item
              name="severity"
              label="严重级别"
              rules={[{ required: true, message: '请选择严重级别' }]}
              style={{ flex: 1 }}
            >
              <Select options={severityOptions} placeholder="选择严重级别" />
            </Form.Item>

            <Form.Item
              name="status"
              label="状态"
              initialValue="active"
              style={{ flex: 1 }}
            >
              <Select
                options={[
                  { value: 'active', label: '启用' },
                  { value: 'inactive', label: '禁用' }
                ]}
              />
            </Form.Item>
          </Space>

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>

          <Form.Item name="evaluationInterval" label="评估间隔" initialValue="1m">
            <Input placeholder="如: 1m, 5m, 1h" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
