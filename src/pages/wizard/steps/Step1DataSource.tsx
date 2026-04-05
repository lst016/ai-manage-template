import React, { useEffect, useState } from 'react'
import { Select, Card, Form, Typography, Button, Modal, Input, message, Space, Tag } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'
import { getDataSources, createDataSource, testDataSourceConnection, DataSourceDTO } from '../../../api/config'

const { Option } = Select
const { Title } = Typography

function Step1DataSource() {
  const { datasourceId, datasourceName, setDatasourceId } = useWizardStore()
  const [dataSources, setDataSources] = useState<DataSourceDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [testing, setTesting] = useState(false)

  // 加载数据源列表
  useEffect(() => {
    loadDataSources()
  }, [])

  const loadDataSources = async () => {
    setLoading(true)
    try {
      const res = await getDataSources()
      if (res.code === 0 && res.data) {
        setDataSources(res.data)
      } else {
        message.error(res.message || '加载数据源失败')
      }
    } catch (error) {
      message.error('加载数据源失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectChange = (value: number) => {
    const ds = dataSources.find(d => d.id === value)
    setDatasourceId(value, ds?.dsName || '')
  }

  const handleCreateDataSource = async () => {
    try {
      const values = await form.validateFields()
      setTesting(true)
      
      // 测试连接
      const testRes = await testDataSourceConnection(values as DataSourceDTO)
      if (testRes.code !== 0 || !testRes.data) {
        message.error('连接测试失败')
        setTesting(false)
        return
      }
      setTesting(false)
      
      // 创建数据源
      const res = await createDataSource(values as DataSourceDTO)
      if (res.code === 0 && res.data) {
        message.success('数据源创建成功')
        setModalVisible(false)
        form.resetFields()
        loadDataSources()
        // 自动选中新创建的数据源
        setDatasourceId(res.data, values.dsName)
      } else {
        message.error(res.message || '创建失败')
      }
    } catch (error) {
      message.error('创建失败')
    }
  }

  return (
    <Card title="选择数据源">
      <Form layout="vertical">
        <Form.Item label="数据源" required>
          <Space>
            <Select
              placeholder="请选择数据源"
              value={datasourceId}
              onChange={handleSelectChange}
              style={{ width: 300 }}
              loading={loading}
            >
              {dataSources.map(ds => (
                <Option key={ds.id} value={ds.id!}>
                  {ds.dsName} <Tag>{ds.dsType}</Tag>
                </Option>
              ))}
            </Select>
            <Button type="primary" onClick={() => setModalVisible(true)}>
              新建数据源
            </Button>
          </Space>
        </Form.Item>
        {datasourceName && (
          <Form.Item label="已选择">
            <Tag color="blue">{datasourceName}</Tag>
          </Form.Item>
        )}
      </Form>

      <Modal
        title="新建数据源"
        open={modalVisible}
        onOk={handleCreateDataSource}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        confirmLoading={testing}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ dsType: 'mysql', port: 3306 }}
        >
          <Form.Item
            name="dsName"
            label="数据源名称"
            rules={[{ required: true, message: '请输入数据源名称' }]}
          >
            <Input placeholder="例如：MySQL生产库" />
          </Form.Item>
          <Form.Item
            name="dsType"
            label="数据库类型"
            rules={[{ required: true, message: '请选择数据库类型' }]}
          >
            <Select>
              <Option value="mysql">MySQL</Option>
              <Option value="postgresql">PostgreSQL</Option>
              <Option value="sqlite">SQLite</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="host"
            label="主机"
            rules={[{ required: true, message: '请输入主机地址' }]}
          >
            <Input placeholder="localhost 或 IP 地址" />
          </Form.Item>
          <Form.Item
            name="port"
            label="端口"
            rules={[{ required: true, message: '请输入端口' }]}
          >
            <Input type="number" placeholder="3306" />
          </Form.Item>
          <Form.Item
            name="databaseName"
            label="数据库名"
            rules={[{ required: true, message: '请输入数据库名称' }]}
          >
            <Input placeholder="例如：app_db" />
          </Form.Item>
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="root" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

export default Step1DataSource
