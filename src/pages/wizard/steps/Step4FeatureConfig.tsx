import { Card, Form, Switch, Space, Typography, Select, Divider, Table, Tag, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { useWizardStore } from '../../../store/wizardStore'

const { Text } = Typography
const { Option } = Select

function Step4FeatureConfig() {
  const { t } = useTranslation()
  const { 
    pageName, 
    setPageName,
    datasourceName,
    selectedTables, 
    searchColumns, 
    tableColumns, 
    formColumns, 
    features, 
    setFeatures,
    searchLayout,
    setSearchLayout
  } = useWizardStore()

  const handleFeatureChange = (key: 'create' | 'update' | 'delete', value: boolean) => {
    setFeatures({ [key]: value })
  }

  return (
    <div>
      <Card title={t('page.wizard.step3PageConfig')}>
        <Form layout="vertical">
          <Form.Item label={t('page.wizard.step3PageName')} required>
            <Input 
              placeholder={t('page.wizard.step3PageNamePlaceholder')} 
              value={pageName}
              onChange={(e) => setPageName(e.target.value)}
            />
          </Form.Item>
        </Form>
      </Card>

      <Card title={t('page.wizard.step3FeatureConfig')} style={{ marginTop: 16 }}>
        <Form layout="vertical">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Form.Item label={t('page.wizard.step3CreateFeature')} style={{ marginBottom: 0 }}>
              <Switch
                checked={features.create}
                onChange={(checked) => handleFeatureChange('create', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.create ? t('page.wizard.step3Enabled') : t('page.wizard.step3Disabled')}
              </Text>
            </Form.Item>
            <Divider style={{ margin: '12px 0' }} />
            <Form.Item label={t('page.wizard.step3UpdateFeature')} style={{ marginBottom: 0 }}>
              <Switch
                checked={features.update}
                onChange={(checked) => handleFeatureChange('update', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.update ? t('page.wizard.step3Enabled') : t('page.wizard.step3Disabled')}
              </Text>
            </Form.Item>
            <Divider style={{ margin: '12px 0' }} />
            <Form.Item label={t('page.wizard.step3DeleteFeature')} style={{ marginBottom: 0 }}>
              <Switch
                checked={features.delete}
                onChange={(checked) => handleFeatureChange('delete', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.delete ? t('page.wizard.step3Enabled') : t('page.wizard.step3Disabled')}
              </Text>
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <Card title={t('page.wizard.step3SearchLayout')} style={{ marginTop: 16 }}>
        <Form layout="vertical">
          <Form.Item label={t('page.wizard.step3LayoutType')}>
            <Select
              value={searchLayout}
              onChange={setSearchLayout}
              style={{ width: 200 }}
            >
              <Option value="inline">{t('page.wizard.step3LayoutInline')}</Option>
              <Option value="horizontal">{t('page.wizard.step3LayoutHorizontal')}</Option>
              <Option value="grid">{t('page.wizard.step3LayoutGrid')}</Option>
            </Select>
          </Form.Item>
          <Text type="secondary">
            {searchLayout === 'inline' && t('page.wizard.step3HintInline')}
            {searchLayout === 'horizontal' && t('page.wizard.step3HintHorizontal')}
            {searchLayout === 'grid' && t('page.wizard.step3HintGrid')}
          </Text>
        </Form>
      </Card>

      <Card title={t('page.wizard.step3Preview')} style={{ marginTop: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>{t('page.wizard.step3BasicInfo')}：</Text>
            <ul style={{ margin: '8px 0' }}>
              <li>{t('page.wizard.step3PageName')}：{pageName || '-'}</li>
              <li>{t('page.wizard.step1DsName')}：{datasourceName || '-'}</li>
              <li>{t('page.wizard.step2TableName')}：{selectedTables[0] || '-'}</li>
            </ul>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div>
            <Text strong>{t('page.wizard.step3FeatureSwitch')}：</Text>
            <div style={{ marginTop: 8 }}>
              <Tag color={features.create ? 'green' : 'default'}>{t('page.wizard.step3CreateFeature')} {features.create ? '✓' : '✗'}</Tag>
              <Tag color={features.update ? 'green' : 'default'}>{t('page.wizard.step3UpdateFeature')} {features.update ? '✓' : '✗'}</Tag>
              <Tag color={features.delete ? 'green' : 'default'}>{t('page.wizard.step3DeleteFeature')} {features.delete ? '✓' : '✗'}</Tag>
            </div>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div>
            <Text strong>{t('page.wizard.step3ColumnStats')}：</Text>
            <ul style={{ margin: '8px 0' }}>
              <li>{t('page.wizard.step3SearchFields')}：{searchColumns.length}</li>
              <li>{t('page.wizard.step3TableColumns')}：{tableColumns.length}</li>
              <li>{t('page.wizard.step3FormFields')}：{formColumns.length}</li>
            </ul>
          </div>

          {searchColumns.length > 0 && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text strong>{t('page.wizard.step3SearchFields')}：</Text>
                <div style={{ marginTop: 8 }}>
                  {searchColumns.map(col => (
                    <Tag key={col.field}>{col.title}</Tag>
                  ))}
                </div>
              </div>
            </>
          )}

          {tableColumns.length > 0 && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text strong>{t('page.wizard.step3TableColumns')}：</Text>
                <Table
                  dataSource={tableColumns}
                  columns={[
                    { title: t('page.wizard.step3Field'), dataIndex: 'field', key: 'field' },
                    { title: t('page.wizard.step3Title'), dataIndex: 'title', key: 'title' },
                    { title: t('page.wizard.step3Type'), dataIndex: 'type', key: 'type' }
                  ]}
                  rowKey="field"
                  size="small"
                  pagination={false}
                  style={{ marginTop: 8 }}
                />
              </div>
            </>
          )}

          {formColumns.length > 0 && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text strong>{t('page.wizard.step3FormFields')}：</Text>
                <Table
                  dataSource={formColumns}
                  columns={[
                    { title: t('page.wizard.step3Field'), dataIndex: 'field', key: 'field' },
                    { title: t('page.wizard.step3Title'), dataIndex: 'title', key: 'title' },
                    { title: t('page.wizard.step3Component'), dataIndex: 'type', key: 'type' }
                  ]}
                  rowKey="field"
                  size="small"
                  pagination={false}
                  style={{ marginTop: 8 }}
                />
              </div>
            </>
          )}
        </Space>
      </Card>
    </div>
  )
}

export default Step4FeatureConfig
