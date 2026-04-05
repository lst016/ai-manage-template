import React, { useState, useEffect } from 'react'
import { Table, Button, Space, Modal, Form, Select, Input, message, Tag, Card, Popconfirm } from 'antd'
import { PlusOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons'
import { getTables, getAllTableRelations, createRelation, deleteRelation } from '@/api/config'

const RelationConfigPage: React.FC = () => {
  const [relations, setRelations] = useState<any[]>([])
  const [tables, setTables] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [selectedDsId, setSelectedDsId] = useState<number>(0)

  useEffect(() => {
    loadData()
  }, [selectedDsId])

  const loadData = async () => {
    try {
      setLoading(true)
      // Load tables and relations in parallel
      let tablesData: any[] = []
      let relationsData: any[] = []

      if (selectedDsId) {
        const [tablesRes, relationsRes] = await Promise.all([
          getTables(selectedDsId),
          getAllTableRelations(selectedDsId)
        ])
        if (tablesRes.code === 200) {
          tablesData = tablesRes.data || []
        }
        if (relationsRes.code === 200) {
          relationsData = relationsRes.data || []
        }
      }

      setTables(tablesData)
      setRelations(relationsData)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const res = await createRelation({
        ...values,
        datasourceId: selectedDsId
      })
      if (res.code === 200) {
        message.success('保存成功')
        setModalVisible(false)
        loadData()
      } else {
        message.error(res.message || '保存失败')
      }
    } catch (err: any) {
      message.error(err.message || '保存失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteRelation(id)
      if (res.code === 200) {
        message.success('删除成功')
        loadData()
      } else {
        message.error(res.message || '删除失败')
      }
    } catch (err: any) {
      message.error(err.message || '删除失败')
    }
  }

  const getRelationTypeTag = (type: string) => {
    const colors: Record<string, string> = {
      'one2one': 'blue',
      'one2many': 'green',
      'many2many': 'orange'
    }
    const labels: Record<string, string> = {
      'one2one': '1:1',
      'one2many': '1:N',
      'many2many': 'N:N'
    }
    return <Tag color={colors[type] || 'default'}>{labels[type] || type}</Tag>
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '主表', dataIndex: 'tableName', width: 150 },
    { title: '关联类型', dataIndex: 'relationType', width: 80, render: (v: string) => getRelationTypeTag(v) },
    { title: '从表', dataIndex: 'foreignTable', width: 150 },
    { title: '外键', dataIndex: 'foreignKey', width: 120 },
    { title: '主键', dataIndex: 'primaryKey', width: 120 },
    { title: '关联名称', dataIndex: 'relationName', width: 150 },
    {
      title: '操作',
      width: 150,
      render: (_: any, record: any) => (
        <Space>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={<><LinkOutlined /> 表关联配置</>}
        extra={
          <Space>
            <span style={{ fontSize: 14, color: '#666' }}>选择数据源：</span>
            <Input
              type="number"
              placeholder="输入数据源ID"
              style={{ width: 120 }}
              onChange={(e) => setSelectedDsId(Number(e.target.value))}
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                form.resetFields()
                setModalVisible(true)
              }}
              disabled={!selectedDsId}
            >
              添加关联
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={relations}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="添加表关联"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSave}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="tableName" label="主表" rules={[{ required: true, message: '请选择主表' }]}>
            <Select showSearch placeholder="选择主表">
              {tables.map((t: any) => (
                <Select.Option key={t.tableName} value={t.tableName}>{t.tableName}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="relationType" label="关联类型" rules={[{ required: true, message: '请选择类型' }]}>
            <Select placeholder="选择关联类型">
              <Select.Option value="one2one">一对一 (1:1)</Select.Option>
              <Select.Option value="one2many">一对多 (1:N)</Select.Option>
              <Select.Option value="many2many">多对多 (N:N)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="foreignTable" label="从表" rules={[{ required: true, message: '请选择从表' }]}>
            <Select showSearch placeholder="选择从表">
              {tables.map((t: any) => (
                <Select.Option key={t.tableName} value={t.tableName}>{t.tableName}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="foreignKey" label="外键字段" rules={[{ required: true, message: '请输入外键字段' }]}>
            <Input placeholder="例如：user_id" />
          </Form.Item>

          <Form.Item name="primaryKey" label="主键字段" rules={[{ required: true, message: '请输入主键字段' }]}>
            <Input placeholder="例如：id" />
          </Form.Item>

          <Form.Item name="relationName" label="关联名称" rules={[{ required: true, message: '请输入关联名称' }]}>
            <Input placeholder="例如：用户-订单" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default RelationConfigPage
