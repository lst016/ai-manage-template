import { Form, Switch, Select, Card, Space, Divider } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'

export interface PageConfig {
  tableName?: string
  tableColumns?: Array<{ field: string; title: string; dataType: string }>
  searchColumns?: string[]
  searchLayout?: 'inline' | 'horizontal' | 'grid'
  features?: {
    create?: boolean
    update?: boolean
    delete?: boolean
  }
}

export interface ConfigPanelProps {
  pageConfig?: PageConfig
  onChange?: (config: Partial<PageConfig>) => void
}

export default function ConfigPanel({ pageConfig, onChange }: ConfigPanelProps) {
  const [form] = Form.useForm()

  const handleValuesChange = (changedValues: any) => {
    onChange?.(changedValues)
  }

  const tableColumns = pageConfig?.tableColumns || []

  return (
    <div style={{ padding: 8, overflow: 'auto', height: '100%' }}>
      <Form
        form={form}
        layout="vertical"
        initialValues={pageConfig}
        onValuesChange={handleValuesChange}
      >
        {/* 搜索栏配置 */}
        <Card
          title="🔍 搜索栏配置"
          size="small"
          style={{ marginBottom: 12 }}
        >
          <Form.Item name={['searchColumns']} label="显示字段">
            <Select mode="multiple" placeholder="选择搜索字段">
              {tableColumns.map((col) => (
                <Select.Option key={col.field} value={col.field}>
                  {col.title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name={['searchLayout']} label="布局">
            <Select placeholder="选择布局">
              <Select.Option value="inline">📱 行内</Select.Option>
              <Select.Option value="horizontal">📏 水平</Select.Option>
              <Select.Option value="grid">📐 网格</Select.Option>
            </Select>
          </Form.Item>
        </Card>

        {/* 表格配置 */}
        <Card
          title="📋 表格配置"
          size="small"
          style={{ marginBottom: 12 }}
        >
          <Form.Item name={['tableColumns']} label="显示列">
            <Select mode="multiple" placeholder="选择表格列">
              {tableColumns.map((col) => (
                <Select.Option key={col.field} value={col.field}>
                  {col.title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Card>

        {/* 功能开关 */}
        <Card
          title="⚡ 功能开关"
          size="small"
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PlusOutlined style={{ color: '#52c41a' }} />
              <span style={{ flex: 1 }}>新增功能</span>
              <Form.Item name={['features', 'create']} valuePropName="checked" style={{ marginBottom: 0 }}>
                <Switch />
              </Form.Item>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <EditOutlined style={{ color: '#1890ff' }} />
              <span style={{ flex: 1 }}>编辑功能</span>
              <Form.Item name={['features', 'update']} valuePropName="checked" style={{ marginBottom: 0 }}>
                <Switch />
              </Form.Item>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DeleteOutlined style={{ color: '#ff4d4f' }} />
              <span style={{ flex: 1 }}>删除功能</span>
              <Form.Item name={['features', 'delete']} valuePropName="checked" style={{ marginBottom: 0 }}>
                <Switch />
              </Form.Item>
            </div>
          </Space>
        </Card>
      </Form>
    </div>
  )
}
