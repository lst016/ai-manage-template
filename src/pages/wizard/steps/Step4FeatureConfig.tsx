import React from 'react'
import { Card, Form, Switch, Space, Typography, Select, Divider, Table, Tag, Input } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'

const { Title, Text } = Typography
const { Option } = Select

interface Step4FeatureConfigProps {
  onFinish?: () => void
}

function Step4FeatureConfig({ onFinish }: Step4FeatureConfigProps) {
  const { 
    pageName, 
    setPageName,
    datasourceId, 
    datasourceName,
    selectedTable, 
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
      <Card title="页面配置">
        <Form layout="vertical">
          <Form.Item label="页面名称" required>
            <Input 
              placeholder="例如：用户管理" 
              value={pageName}
              onChange={(e) => setPageName(e.target.value)}
            />
          </Form.Item>
        </Form>
      </Card>

      <Card title="功能配置" style={{ marginTop: 16 }}>
        <Form layout="vertical">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Form.Item label="创建功能" style={{ marginBottom: 0 }}>
              <Switch
                checked={features.create}
                onChange={(checked) => handleFeatureChange('create', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.create ? '启用' : '禁用'}
              </Text>
            </Form.Item>
            <Divider style={{ margin: '12px 0' }} />
            <Form.Item label="更新功能" style={{ marginBottom: 0 }}>
              <Switch
                checked={features.update}
                onChange={(checked) => handleFeatureChange('update', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.update ? '启用' : '禁用'}
              </Text>
            </Form.Item>
            <Divider style={{ margin: '12px 0' }} />
            <Form.Item label="删除功能" style={{ marginBottom: 0 }}>
              <Switch
                checked={features.delete}
                onChange={(checked) => handleFeatureChange('delete', checked)}
              />
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {features.delete ? '启用' : '禁用'}
              </Text>
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <Card title="搜索栏布局" style={{ marginTop: 16 }}>
        <Form layout="vertical">
          <Form.Item label="布局方式">
            <Select
              value={searchLayout}
              onChange={setSearchLayout}
              style={{ width: 200 }}
            >
              <Option value="inline">行内布局 (inline)</Option>
              <Option value="horizontal">水平布局 (horizontal)</Option>
              <Option value="grid">网格布局 (grid)</Option>
            </Select>
          </Form.Item>
          <Text type="secondary">
            {searchLayout === 'inline' && '搜索条件在一行内显示，适合条件较少的情况'}
            {searchLayout === 'horizontal' && '标签和输入框水平排列，节省垂直空间'}
            {searchLayout === 'grid' && '搜索条件以网格形式排列，标签在输入框上方'}
          </Text>
        </Form>
      </Card>

      <Card title="配置预览" style={{ marginTop: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>基本信息：</Text>
            <ul style={{ margin: '8px 0' }}>
              <li>页面名称：{pageName || '-'}</li>
              <li>数据源：{datasourceName || '-'}</li>
              <li>数据表：{selectedTable || '-'}</li>
            </ul>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div>
            <Text strong>功能开关：</Text>
            <div style={{ marginTop: 8 }}>
              <Tag color={features.create ? 'green' : 'default'}>创建 {features.create ? '✓' : '✗'}</Tag>
              <Tag color={features.update ? 'green' : 'default'}>更新 {features.update ? '✓' : '✗'}</Tag>
              <Tag color={features.delete ? 'green' : 'default'}>删除 {features.delete ? '✓' : '✗'}</Tag>
            </div>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div>
            <Text strong>列配置统计：</Text>
            <ul style={{ margin: '8px 0' }}>
              <li>搜索栏字段：{searchColumns.length} 个</li>
              <li>表格列：{tableColumns.length} 个</li>
              <li>表单字段：{formColumns.length} 个</li>
            </ul>
          </div>

          {searchColumns.length > 0 && (
            <>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text strong>搜索栏字段：</Text>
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
                <Text strong>表格列：</Text>
                <Table
                  dataSource={tableColumns}
                  columns={[
                    { title: '字段', dataIndex: 'field', key: 'field' },
                    { title: '标题', dataIndex: 'title', key: 'title' },
                    { title: '类型', dataIndex: 'type', key: 'type' }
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
                <Text strong>表单字段：</Text>
                <Table
                  dataSource={formColumns}
                  columns={[
                    { title: '字段', dataIndex: 'field', key: 'field' },
                    { title: '标题', dataIndex: 'title', key: 'title' },
                    { title: '组件', dataIndex: 'type', key: 'type' }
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
