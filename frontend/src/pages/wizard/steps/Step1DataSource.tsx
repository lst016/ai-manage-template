import { useEffect, useState } from 'react'
import { Select, Card, Form, Button, Modal, Input, message, Space, Tag, Typography, Alert } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'
import { getDataSources, createDataSource, testDataSourceConnection, DataSourceDTO } from '../../../api/config'

const { Option } = Select
const { Text } = Typography

// 数据源类型配置
const dsTypes = [
  { value: 'mysql', label: 'MySQL', icon: '🐬', defaultPort: 3306 },
  { value: 'postgresql', label: 'PostgreSQL', icon: '🐘', defaultPort: 5432 },
  { value: 'sqlserver', label: 'SQL Server', icon: '📊', defaultPort: 1433 },
]

function Step1DataSource() {
  const { datasourceId, datasourceName, setDatasourceId } = useWizardStore()
  const [dataSources, setDataSources] = useState<DataSourceDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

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

  // 测试连接
  const handleTestConnection = async () => {
    try {
      const values = await form.validateFields()
      setTesting(true)
      setTestResult(null)
      
      const testRes = await testDataSourceConnection(values as DataSourceDTO)
      if (testRes.code === 0 && testRes.data) {
        setTestResult({ success: true, message: '连接成功！' })
        message.success('连接测试通过')
      } else {
        setTestResult({ success: false, message: testRes.message || '连接失败' })
        message.error('连接测试失败')
      }
    } catch (error) {
      setTestResult({ success: false, message: '测试过程出错' })
      message.error('测试过程出错')
    } finally {
      setTesting(false)
    }
  }

  const handleCreateDataSource = async () => {
    try {
      const values = await form.validateFields()
      
      // 如果没有测试过连接，先测试
      if (!testResult?.success) {
        message.warning('请先测试连接')
        return
      }
      
      // 创建数据源
      const res = await createDataSource(values as DataSourceDTO)
      if (res.code === 0 && res.data) {
        message.success('数据源创建成功')
        setModalVisible(false)
        form.resetFields()
        setTestResult(null)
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

  // 数据源类型变化时更新默认端口
  const handleDsTypeChange = (dsType: string) => {
    const config = dsTypes.find(d => d.value === dsType)
    if (config) {
      form.setFieldsValue({ port: config.defaultPort })
    }
  }

  // 获取类型图标
  const getTypeIcon = (dsType: string) => {
    const config = dsTypes.find(d => d.value === dsType)
    return config ? config.icon : '📦'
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
                  {getTypeIcon(ds.dsType)} {ds.dsName} <Tag>{ds.dsType.toUpperCase()}</Tag>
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
          setTestResult(null)
        }}
        okText="创建"
        cancelText="取消"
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
            <Select onChange={handleDsTypeChange}>
              {dsTypes.map(config => (
                <Option key={config.value} value={config.value}>
                  {config.icon} {config.label}
                </Option>
              ))}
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
          
          <Form.Item label=" ">
            <Button 
              onClick={handleTestConnection} 
              loading={testing}
              icon={testing ? undefined : '🔗'}
              block
            >
              {testing ? '测试中...' : '测试连接'}
            </Button>
          </Form.Item>
          
          {testResult && (
            <Form.Item label=" ">
              <Alert 
                message={testResult.success ? '✅ 连接成功' : '❌ 连接失败'} 
                description={testResult.message}
                type={testResult.success ? 'success' : 'error'}
                showIcon
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </Card>
  )
}

export default Step1DataSource
