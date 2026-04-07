import { useEffect, useState } from 'react'
import { Select, Card, Form, Button, Modal, Input, message, Space, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { useWizardStore } from '../../../store/wizardStore'
import { getDataSources, createDataSource, testDataSourceConnection, DataSourceDTO } from '../../../api/config'

const { Option } = Select

function Step1DataSource() {
  const { t } = useTranslation()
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
        message.error(res.message || t('page.wizard.step1LoadFailed'))
      }
    } catch (error) {
      message.error(t('page.wizard.step1LoadFailed'))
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
        message.error(t('page.wizard.step1TestFailed'))
        setTesting(false)
        return
      }
      setTesting(false)
      
      // 创建数据源
      const res = await createDataSource(values as DataSourceDTO)
      if (res.code === 0 && res.data) {
        message.success(t('page.wizard.step1CreateSuccess'))
        setModalVisible(false)
        form.resetFields()
        loadDataSources()
        // 自动选中新创建的数据源
        setDatasourceId(res.data, values.dsName)
      } else {
        message.error(res.message || t('page.wizard.step1CreateFailed'))
      }
    } catch (error) {
      message.error(t('page.wizard.step1CreateFailed'))
    }
  }

  return (
    <Card title={t('page.wizard.step1SelectDs')}>
      <Form layout="vertical">
        <Form.Item label={t('page.wizard.step1DsName')} required>
          <Space>
            <Select
              placeholder={t('page.wizard.step1Placeholder')}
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
              {t('page.wizard.step1CreateDs')}
            </Button>
          </Space>
        </Form.Item>
        {datasourceName && (
          <Form.Item label={t('page.wizard.step1Selected')}>
            <Tag color="blue">{datasourceName}</Tag>
          </Form.Item>
        )}
      </Form>

      <Modal
        title={t('page.wizard.step1CreateDs')}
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
            label={t('page.wizard.step1DsName')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Input placeholder={t('page.wizard.step1DsName')} />
          </Form.Item>
          <Form.Item
            name="dsType"
            label={t('page.wizard.step1DsType')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Select>
              <Option value="mysql">MySQL</Option>
              <Option value="postgresql">PostgreSQL</Option>
              <Option value="sqlite">SQLite</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="host"
            label={t('page.wizard.step1Host')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Input placeholder={t('page.wizard.step1Host')} />
          </Form.Item>
          <Form.Item
            name="port"
            label={t('page.wizard.step1Port')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Input type="number" placeholder="3306" />
          </Form.Item>
          <Form.Item
            name="databaseName"
            label={t('page.wizard.step1DatabaseName')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Input placeholder={t('page.wizard.step1DatabaseName')} />
          </Form.Item>
          <Form.Item
            name="username"
            label={t('page.wizard.step1Username')}
            rules={[{ required: true, message: t('formRules.fieldRequired') }]}
          >
            <Input placeholder={t('page.wizard.step1Username')} />
          </Form.Item>
          <Form.Item
            name="password"
            label={t('page.wizard.step1Password')}
          >
            <Input.Password placeholder={t('page.wizard.step1Password')} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

export default Step1DataSource
