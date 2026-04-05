import React, { useState, useEffect } from 'react'
import { Table, Button, Space, Modal, Form, Input, Select, message, Tag, Card, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ApiOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { getDataSources, testDataSourceConnection, createDataSource, getDataSource, deleteDataSource } from '@/api/config'

const { Option } = Select

const DataSourcePage: React.FC = () => {
  const [datasources, setDatasources] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingDs, setEditingDs] = useState<any>(null)
  const [form] = Form.useForm()
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    loadDatasources()
  }, [])

  const loadDatasources = async () => {
    try {
      setLoading(true)
      const res = await getDataSources()
      if (res.code === 200) {
        setDatasources(res.data || [])
      }
    } finally {
      setLoading(false)
    }
  }

  const handleTest = async () => {
    try {
      setTesting(true)
      const values = await form.validateFields()
      const res = await testDataSourceConnection(values)
      if (res.code === 200) {
        message.success('连接成功！')
      } else {
        message.error(res.message || '连接失败')
      }
    } catch (err: any) {
      message.error(err.message || '测试失败')
    } finally {
      setTesting(false)
    }
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const res = await createDataSource(values)
      if (res.code === 200) {
        message.success('保存成功')
        setModalVisible(false)
        loadDatasources()
      } else {
        message.error(res.message || '保存失败')
      }
    } catch (err: any) {
      message.error(err.message || '保存失败')
    }
  }

  const handleEdit = async (record: any) => {
    try {
      const res = await getDataSource(record.id)
      if (res.code === 200) {
        setEditingDs(res.data)
        form.setFieldsValue(res.data)
        setModalVisible(true)
      }
    } catch (err: any) {
      message.error(err.message || '获取详情失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteDataSource(id)
      if (res.code === 200) {
        message.success('删除成功')
        loadDatasources()
      } else {
        message.error(res.message || '删除失败')
      }
    } catch (err: any) {
      message.error(err.message || '删除失败')
    }
  }

  const openAddModal = () => {
    setEditingDs(null)
    form.resetFields()
    setModalVisible(true)
  }

  const getDsTypeTag = (type: string) => {
    const colors: Record<string, string> = {
      mysql: 'blue',
      postgresql: 'green',
      sqlserver: 'red'
    }
    return <Tag color={colors[type] || 'default'}>{type.toUpperCase()}</Tag>
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '名称', dataIndex: 'dsName', width: 150 },
    { title: '类型', dataIndex: 'dsType', width: 100, render: (v: string) => getDsTypeTag(v) },
    { title: '主机', dataIndex: 'host', width: 150 },
    { title: '端口', dataIndex: 'port', width: 80 },
    { title: '数据库', dataIndex: 'databaseName', width: 120 },
    {
      title: '操作',
      width: 150,
      render: (_: any, record: any) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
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
        title={<><ApiOutlined /> 数据源配置</>}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
            添加数据源
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={datasources}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingDs ? '编辑数据源' : '添加数据源'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSave}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="dsName" label="数据源名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="例如：生产环境MySQL" />
          </Form.Item>

          <Form.Item name="dsType" label="数据库类型" rules={[{ required: true, message: '请选择类型' }]}>
            <Select placeholder="选择数据库类型">
              <Option value="mysql">MySQL</Option>
              <Option value="postgresql">PostgreSQL</Option>
              <Option value="sqlserver">SQL Server</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="host"
            label="主机地址"
            rules={[{ required: true, message: '请输入主机地址' }]}
          >
            <Input placeholder="localhost" />
          </Form.Item>

          <Form.Item name="port" label="端口" rules={[{ required: true, message: '请输入端口' }]}>
            <Input type="number" placeholder="3307" />
          </Form.Item>

          <Form.Item name="databaseName" label="数据库名" rules={[{ required: true, message: '请输入数据库名' }]}>
            <Input placeholder="aimanage" />
          </Form.Item>

          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="root" />
          </Form.Item>

          <Form.Item name="password" label="密码">
            <Input.Password placeholder="••••••••" />
          </Form.Item>

          <Form.Item>
            <Button
              icon={<CheckCircleOutlined />}
              onClick={handleTest}
              loading={testing}
            >
              测试连接
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DataSourcePage
