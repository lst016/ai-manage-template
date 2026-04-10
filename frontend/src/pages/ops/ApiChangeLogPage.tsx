import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Select, DatePicker, Statistic, Row, Col, message, Modal, Form, Input, Typography, Descriptions, Tabs, Empty } from 'antd'
import { ReloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined, HistoryOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  getApiChangeLogs,
  createApiChangeLog,
  updateApiChangeLog,
  deleteApiChangeLog,
  getApiVersions,
  ApiChangeLog,
  ApiSchemaVersion,
  ChangeType,
  ChangeImpact
} from '../../api/session'

const { Text, Title } = Typography

const changeTypeColors: Record<ChangeType, string> = {
  created: 'success',
  updated: 'blue',
  deleted: 'red',
  deprecated: 'warning'
}

const changeTypeLabels: Record<ChangeType, string> = {
  created: '新增',
  updated: '更新',
  deleted: '删除',
  deprecated: '废弃'
}

const impactColors: Record<ChangeImpact, string> = {
  breaking: 'red',
  major: 'orange',
  minor: 'default'
}

const impactLabels: Record<ChangeImpact, string> = {
  breaking: '破坏性变更',
  major: '重大变更',
  minor: '轻微变更'
}

export default function ApiChangeLogPage() {
  const [data, setData] = useState<ApiChangeLog[]>([])
  const [versions, setVersions] = useState<ApiSchemaVersion[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [versionModalVisible, setVersionModalVisible] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState<ApiSchemaVersion | null>(null)
  const [editingLog, setEditingLog] = useState<ApiChangeLog | null>(null)
  const [filters, setFilters] = useState<{
    changeType?: ChangeType
    impact?: ChangeImpact
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 20 })
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [dataRes, versionsRes] = await Promise.all([
        getApiChangeLogs(filters),
        getApiVersions()
      ])
      setData(dataRes.items)
      setTotal(dataRes.total)
      setVersions(versionsRes)
    } catch (e) {
      message.error('获取变更日志失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleAdd = () => {
    setEditingLog(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: ApiChangeLog) => {
    setEditingLog(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteApiChangeLog(id)
      message.success('删除成功')
      fetchData()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingLog?.id) {
        await updateApiChangeLog(editingLog.id, values)
        message.success('更新成功')
      } else {
        await createApiChangeLog(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (e) {
      message.error('保存失败')
    }
  }

  const handleViewVersion = (version: ApiSchemaVersion) => {
    setSelectedVersion(version)
    setVersionModalVisible(true)
  }

  const columns: ColumnsType<ApiChangeLog> = [
    {
      title: 'API 路径',
      dataIndex: 'apiPath',
      key: 'apiPath',
      render: (path, record) => (
        <Space direction="vertical" size="small">
          <Text code>{record.method} {path}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>v{record.version}</Text>
        </Space>
      )
    },
    {
      title: '变更类型',
      dataIndex: 'changeType',
      key: 'changeType',
      width: 80,
      render: (type: ChangeType) => (
        <Tag color={changeTypeColors[type]}>{changeTypeLabels[type]}</Tag>
      )
    },
    {
      title: '影响级别',
      dataIndex: 'impact',
      key: 'impact',
      width: 100,
      render: (impact: ChangeImpact) => (
        <Tag color={impactColors[impact]}>{impactLabels[impact]}</Tag>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '迁移指南',
      dataIndex: 'migrationGuide',
      key: 'migrationGuide',
      ellipsis: true
    },
    {
      title: '创建人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 100
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id!)} />
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总会话数" value={total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="破坏性变更"
              value={data.filter((d) => d.impact === 'breaking').length}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="新增 API"
              value={data.filter((d) => d.changeType === 'created').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="废弃 API"
              value={data.filter((d) => d.changeType === 'deprecated').length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="API 变更日志"
        extra={
          <Space>
            <Select
              placeholder="变更类型"
              allowClear
              style={{ width: 100 }}
              onChange={(v) => setFilters({ ...filters, changeType: v, page: 1 })}
              options={Object.entries(changeTypeLabels).map(([value, label]) => ({ value, label }))}
            />
            <Select
              placeholder="影响级别"
              allowClear
              style={{ width: 120 }}
              onChange={(v) => setFilters({ ...filters, impact: v, page: 1 })}
              options={Object.entries(impactLabels).map(([value, label]) => ({ value, label }))}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加变更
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

      <Card title="版本历史" style={{ marginTop: 16 }}>
        <Space wrap>
          {versions.map((v) => (
            <Card
              key={v.version}
              size="small"
              style={{ width: 200, cursor: 'pointer' }}
              onClick={() => handleViewVersion(v)}
            >
              <Space direction="vertical">
                <Text strong>v{v.version}</Text>
                <Text type="secondary">{new Date(v.createdAt).toLocaleDateString('zh-CN')}</Text>
                <Space>
                  <Tag color="blue">{v.totalChanges} 变更</Tag>
                  {v.breakingChanges > 0 && (
                    <Tag color="red">{v.breakingChanges} 破坏性</Tag>
                  )}
                </Space>
              </Space>
            </Card>
          ))}
          {versions.length === 0 && <Empty description="暂无版本历史" />}
        </Space>
      </Card>

      <Modal
        title={editingLog ? '编辑变更日志' : '添加变更日志'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Space style={{ width: '100%' }} size="middle">
            <Form.Item
              name="method"
              label="HTTP 方法"
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={[
                { value: 'GET', label: 'GET' },
                { value: 'POST', label: 'POST' },
                { value: 'PUT', label: 'PUT' },
                { value: 'DELETE', label: 'DELETE' },
                { value: 'PATCH', label: 'PATCH' }
              ]} />
            </Form.Item>

            <Form.Item
              name="apiPath"
              label="API 路径"
              rules={[{ required: true }]}
              style={{ flex: 2 }}
            >
              <Input placeholder="/api/v1/resource" />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size="middle">
            <Form.Item
              name="changeType"
              label="变更类型"
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={Object.entries(changeTypeLabels).map(([value, label]) => ({ value, label }))} />
            </Form.Item>

            <Form.Item
              name="impact"
              label="影响级别"
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={Object.entries(impactLabels).map(([value, label]) => ({ value, label }))} />
            </Form.Item>

            <Form.Item
              name="version"
              label="版本号"
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="1.0.0" />
            </Form.Item>
          </Space>

          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item name="migrationGuide" label="迁移指南">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="deprecationDate" label="废弃日期">
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`版本 ${selectedVersion?.version} 变更详情`}
        open={versionModalVisible}
        onCancel={() => setVersionModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedVersion && (
          <Descriptions column={2} bordered style={{ marginBottom: 16 }}>
            <Descriptions.Item label="版本">{selectedVersion.version}</Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {new Date(selectedVersion.createdAt).toLocaleString('zh-CN')}
            </Descriptions.Item>
            <Descriptions.Item label="总变更数">{selectedVersion.totalChanges}</Descriptions.Item>
            <Descriptions.Item label="破坏性变更">{selectedVersion.breakingChanges}</Descriptions.Item>
          </Descriptions>
        )}
        <Table
          columns={columns}
          dataSource={selectedVersion?.changelog || []}
          rowKey="id"
          size="small"
          pagination={false}
        />
      </Modal>
    </div>
  )
}
