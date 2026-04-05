import { useState, useEffect } from 'react'
import { 
  Tabs, Card, Form, Select, Switch, InputNumber, 
  Button, Space, Tag, Modal, message, Table, Divider, Input
} from 'antd'
import { 
  PlusOutlined, DeleteOutlined, DragOutlined,
  SaveOutlined, EyeOutlined, SwapOutlined
} from '@ant-design/icons'
import type { ColumnConfig, SearchColumn, FeatureConfig, PageConfig } from '../../types'

interface EnhancedConfigPanelProps {
  pageConfig: PageConfig
  onChange?: (config: Partial<PageConfig>) => void
  onSave?: (config: PageConfig) => void
  onAiSuggest?: () => void
}

type TabKey = 'columns' | 'search' | 'features' | 'preview'

export default function EnhancedConfigPanel({ 
  pageConfig, 
  onChange,
  onSave,
  onAiSuggest 
}: EnhancedConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('columns')
  const [localConfig, setLocalConfig] = useState<PageConfig>(pageConfig)
  
  // 同步外部配置变化
  useEffect(() => {
    setLocalConfig(pageConfig)
  }, [pageConfig])
  
  // 更新配置
  const updateConfig = (changes: Partial<PageConfig>) => {
    const newConfig = { ...localConfig, ...changes }
    setLocalConfig(newConfig)
    onChange?.(changes)
  }
  
  // 列操作
  const addColumn = () => {
    Modal.confirm({
      title: '添加列',
      content: (
        <Form layout="vertical">
          <Form.Item label="字段名">
            <Input id="new-field-name" />
          </Form.Item>
          <Form.Item label="显示标题">
            <Input id="new-field-title" />
          </Form.Item>
          <Form.Item label="类型">
            <Select id="new-field-type" style={{ width: '100%' }}>
              <Select.Option value="text">文本</Select.Option>
              <Select.Option value="number">数字</Select.Option>
              <Select.Option value="date">日期</Select.Option>
              <Select.Option value="enum">下拉选择</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      ),
      onOk: () => {
        const fieldName = (document.getElementById('new-field-name') as HTMLInputElement).value
        const fieldTitle = (document.getElementById('new-field-title') as HTMLInputElement).value
        const fieldType = (document.getElementById('new-field-type') as HTMLSelectElement).value
        
        const newColumn: ColumnConfig = {
          field: fieldName,
          title: fieldTitle,
          type: fieldType as 'text' | 'number' | 'date' | 'enum',
          width: 120,
          sortable: true,
          resizable: true
        }
        
        updateConfig({
          tableColumns: [...(localConfig.tableColumns || []), newColumn] as any
        })
      }
    })
  }
  
  const removeColumn = (field: string) => {
    updateConfig({
      tableColumns: localConfig.tableColumns?.filter(c => c.field !== field)
    })
  }
  
  const updateColumn = (field: string, changes: Partial<ColumnConfig>) => {
    const columns = localConfig.tableColumns?.map(c => 
      c.field === field ? { ...c, ...changes } : c
    )
    updateConfig({ tableColumns: columns } as any)
  }
  
  // 保存配置
  const handleSave = () => {
    onSave?.(localConfig)
    message.success('配置已保存')
  }
  
  // 预览
  const showPreview = () => {
    Modal.info({
      title: '配置预览',
      width: 800,
      content: (
        <div>
          <h4>页面信息</h4>
          <p>页面名称: {localConfig.pageName}</p>
          <p>数据表: {localConfig.tableName}</p>
          <Divider />
          <h4>表格列 ({localConfig.tableColumns?.length || 0})</h4>
          <Table 
            size="small"
            dataSource={localConfig.tableColumns || []}
            rowKey="field"
            columns={[
              { title: '字段', dataIndex: 'field' },
              { title: '标题', dataIndex: 'title' },
              { title: '类型', dataIndex: 'type' },
              { title: '宽度', dataIndex: 'width' }
            ]}
          />
        </div>
      )
    })
  }
  
  // 转换现有列为增强格式
  const getEnhancedColumns = (): ColumnConfig[] => {
    return (localConfig.tableColumns || []).map(col => {
      if ('type' in col) {
        return col as ColumnConfig
      }
      return {
        field: col.field,
        title: col.title,
        type: 'text',
        width: 120,
        sortable: true,
        resizable: true
      } as ColumnConfig
    })
  }
  
  const enhancedColumns = getEnhancedColumns()
  
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Tab 切换 */}
      <Tabs 
        activeKey={activeTab} 
        onChange={k => setActiveTab(k as TabKey)}
        items={[
          { key: 'columns', label: '表格列' },
          { key: 'search', label: '搜索栏' },
          { key: 'features', label: '功能' },
          { key: 'preview', label: '预览' }
        ]}
        style={{ padding: '0 16px' }}
      />
      
      {/* 内容区 */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {activeTab === 'columns' && (
          <div>
            <Space style={{ marginBottom: 16 }}>
              <Button icon={<PlusOutlined />} onClick={addColumn}>添加列</Button>
              <Button icon={<SwapOutlined />} onClick={onAiSuggest}>
                AI 建议
              </Button>
            </Space>
            
            {/* 列列表 */}
            <div>
              {enhancedColumns.map((col, index) => (
                <Card 
                  key={col.field} 
                  size="small" 
                  style={{ marginBottom: 8 }}
                  actions={[
                    <DragOutlined key="drag" />,
                    <DeleteOutlined key="delete" onClick={() => removeColumn(col.field)} />
                  ]}
                >
                  <Space>
                    <Tag>{index + 1}</Tag>
                    <Form layout="inline" size="small">
                      <Form.Item label="标题">
                        <Input 
                          value={col.title} 
                          onChange={e => updateColumn(col.field, { title: e.target.value })}
                          style={{ width: 100 }}
                        />
                      </Form.Item>
                      <Form.Item label="类型">
                        <Select 
                          value={col.type} 
                          onChange={v => updateColumn(col.field, { type: v })}
                          style={{ width: 80 }}
                        >
                          <Select.Option value="text">文本</Select.Option>
                          <Select.Option value="number">数字</Select.Option>
                          <Select.Option value="date">日期</Select.Option>
                          <Select.Option value="enum">枚举</Select.Option>
                        </Select>
                      </Form.Item>
                      <Form.Item label="宽度">
                        <InputNumber 
                          value={col.width} 
                          onChange={v => updateColumn(col.field, { width: v || 100 })}
                          min={50}
                          max={500}
                          style={{ width: 70 }}
                        />
                      </Form.Item>
                      <Form.Item label="可排序">
                        <Switch checked={col.sortable} onChange={v => updateColumn(col.field, { sortable: v })} />
                      </Form.Item>
                      <Form.Item label="可调整">
                        <Switch checked={col.resizable} onChange={v => updateColumn(col.field, { resizable: v })} />
                      </Form.Item>
                    </Form>
                  </Space>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'search' && (
          <div>
            <h4>搜索栏配置</h4>
            <Form layout="vertical">
              <Form.Item label="显示的搜索字段">
                <Select 
                  mode="multiple"
                  value={localConfig.searchColumns || []}
                  onChange={fields => {
                    updateConfig({ searchColumns: fields })
                  }}
                >
                  {enhancedColumns.map(col => (
                    <Select.Option key={col.field} value={col.field}>
                      {col.title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Form>
          </div>
        )}
        
        {activeTab === 'features' && (
          <div>
            <h4>功能开关</h4>
            <Card>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Switch 
                    checked={localConfig.features?.create} 
                    onChange={v => updateConfig({ features: { ...localConfig.features, create: v, update: localConfig.features?.update, delete: localConfig.features?.delete } })}
                  />
                  <span style={{ marginLeft: 8 }}>新增功能</span>
                </div>
                <div>
                  <Switch 
                    checked={localConfig.features?.update} 
                    onChange={v => updateConfig({ features: { ...localConfig.features, update: v, create: localConfig.features?.create, delete: localConfig.features?.delete } })}
                  />
                  <span style={{ marginLeft: 8 }}>编辑功能</span>
                </div>
                <div>
                  <Switch 
                    checked={localConfig.features?.delete} 
                    onChange={v => updateConfig({ features: { ...localConfig.features, delete: v, create: localConfig.features?.create, update: localConfig.features?.update } })}
                  />
                  <span style={{ marginLeft: 8 }}>删除功能</span>
                </div>
              </Space>
            </Card>
          </div>
        )}
        
        {activeTab === 'preview' && (
          <div>
            <h4>配置预览</h4>
            <pre style={{ background: '#f5f5f5', padding: 16, borderRadius: 4, overflow: 'auto' }}>
              {JSON.stringify(localConfig, null, 2)}
            </pre>
          </div>
        )}
      </div>
      
      {/* 底部操作栏 */}
      <div style={{ padding: 16, borderTop: '1px solid #f0f0f0' }}>
        <Space>
          <Button icon={<SaveOutlined />} type="primary" onClick={handleSave}>
            保存配置
          </Button>
          <Button icon={<EyeOutlined />} onClick={showPreview}>
            预览
          </Button>
        </Space>
      </div>
    </div>
  )
}
