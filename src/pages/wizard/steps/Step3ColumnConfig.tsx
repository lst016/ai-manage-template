import { useEffect, useState } from 'react'
import { Card, Table, Checkbox, Select, Tag, Space, message, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { useWizardStore, ColumnConfig } from '../../../store/wizardStore'
import { getColumns, ColumnDTO } from '../../../api/config'

const { Option } = Select
const { Text } = Typography

// 根据数据类型推断组件类型
function inferComponentType(columnType: string): ColumnConfig['type'] {
  const type = columnType.toLowerCase()
  if (type.includes('varchar') || type.includes('text') || type.includes('char')) {
    return 'input'
  }
  if (type.includes('int') || type.includes('bigint') || type.includes('smallint') || type.includes('tinyint')) {
    return 'number'
  }
  if (type.includes('datetime') || type.includes('timestamp') || type.includes('date')) {
    return 'date'
  }
  if (type.includes('decimal') || type.includes('float') || type.includes('double')) {
    return 'number'
  }
  return 'input'
}

// 列信息接口
interface ColumnInfo extends ColumnDTO {
  key: string
  // 本地配置状态
  inSearch: boolean
  inTable: boolean
  inForm: boolean
  formType: ColumnConfig['type']
  title: string
}

function Step3ColumnConfig() {
  const { t } = useTranslation()
  const { datasourceId, selectedTables, setSearchColumns, setTableColumns, setFormColumns } = useWizardStore()
  const [columns, setColumns] = useState<ColumnInfo[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (datasourceId && selectedTables.length > 0) {
      loadColumns()
    } else {
      setColumns([])
    }
  }, [datasourceId, selectedTables])

  const loadColumns = async () => {
    if (!datasourceId || selectedTables.length === 0) return
    
    setLoading(true)
    try {
      const res = await getColumns(datasourceId, selectedTables[0])
      if (res.code === 0 && res.data) {
        // 转换为本地状态
        const columnInfos: ColumnInfo[] = res.data.map(col => {
          const title = col.columnComment || col.columnName
          const formType = inferComponentType(col.columnType)
          return {
            ...col,
            key: col.columnName,
            title,
            formType,
            inSearch: false,
            inTable: true, // 默认显示在表格中
            inForm: col.columnKey !== 'PRI' // 主键默认不在表单中
          }
        })
        setColumns(columnInfos)
        
        // 自动设置表格列
        setTableColumns(columnInfos.map(col => ({
          field: col.columnName,
          title: col.title,
          type: inferComponentType(col.columnType),
          visible: true,
          position: ['table']
        })))
      } else {
        message.error(res.message || t('page.wizard.step2LoadFailed'))
      }
    } catch (error) {
      message.error(t('page.wizard.step2LoadFailed'))
    } finally {
      setLoading(false)
    }
  }

  // 更新列的用途
  const updateColumnUsage = (field: string, usage: 'search' | 'table' | 'form', checked: boolean) => {
    setColumns(prev => prev.map(col => {
      if (col.columnName !== field) return col
      
      const updated = { ...col }
      if (usage === 'search') updated.inSearch = checked
      else if (usage === 'table') updated.inTable = checked
      else if (usage === 'form') updated.inForm = checked
      
      return updated
    }))
    
    // 更新 store
    updateStoreColumns()
  }

  // 更新列的表单类型
  const updateFormType = (field: string, type: ColumnConfig['type']) => {
    setColumns(prev => prev.map(col => {
      if (col.columnName !== field) return col
      return { ...col, formType: type }
    }))
    updateStoreColumns()
  }

  // 从本地状态更新 store
  const updateStoreColumns = () => {
    // 计算 searchColumns
    const searchCols = columns
      .filter(col => col.inSearch)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: true,
        position: ['search'] as ('search' | 'table' | 'form')[]
      }))
    setSearchColumns(searchCols)

    // 计算 tableColumns
    const tableCols = columns
      .filter(col => col.inTable)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: true,
        position: ['table'] as ('search' | 'table' | 'form')[]
      }))
    setTableColumns(tableCols)

    // 计算 formColumns
    const formCols = columns
      .filter(col => col.inForm)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: true,
        position: ['form'] as ('search' | 'table' | 'form')[]
      }))
    setFormColumns(formCols)
  }

  const columnsTable = [
    { 
      title: t('page.wizard.step2TableName'), 
      dataIndex: 'columnName', 
      key: 'columnName',
      width: 150
    },
    { 
      title: t('page.wizard.step3Title'), 
      dataIndex: 'title', 
      key: 'title',
      width: 150
    },
    { 
      title: t('page.wizard.step3Type'), 
      dataIndex: 'columnType', 
      key: 'columnType',
      width: 120
    },
    { 
      title: t('page.wizard.step2Nullable'), 
      dataIndex: 'isNullable', 
      key: 'isNullable',
      width: 80,
      render: (v: string) => v === 'YES' ? t('page.wizard.step3Enabled') : t('page.wizard.step3Disabled')
    },
    { 
      title: t('page.wizard.step2PrimaryKey'), 
      dataIndex: 'columnKey', 
      key: 'columnKey',
      width: 80,
      render: (v: string) => v === 'PRI' ? <Tag color="red">PRI</Tag> : ''
    },
    {
      title: t('page.wizard.step2SearchColumn'),
      dataIndex: 'inSearch',
      key: 'inSearch',
      width: 100,
      render: (v: boolean, record: ColumnInfo) => (
        <Checkbox
          checked={v}
          onChange={(e) => updateColumnUsage(record.columnName, 'search', e.target.checked)}
        />
      )
    },
    {
      title: t('page.wizard.step2TableColumn'),
      dataIndex: 'inTable',
      key: 'inTable',
      width: 100,
      render: (v: boolean, record: ColumnInfo) => (
        <Checkbox
          checked={v}
          onChange={(e) => updateColumnUsage(record.columnName, 'table', e.target.checked)}
        />
      )
    },
    {
      title: t('page.wizard.step2FormField'),
      dataIndex: 'inForm',
      key: 'inForm',
      width: 120,
      render: (v: boolean, record: ColumnInfo) => (
        <Checkbox
          checked={v}
          disabled={record.columnKey === 'PRI'}
          onChange={(e) => updateColumnUsage(record.columnName, 'form', e.target.checked)}
        />
      )
    },
    {
      title: t('page.wizard.step2FormComponent'),
      dataIndex: 'formType',
      key: 'formType',
      width: 130,
      render: (v: ColumnConfig['type'], record: ColumnInfo) => (
        record.inForm ? (
          <Select
            value={v}
            onChange={(type) => updateFormType(record.columnName, type)}
            size="small"
            style={{ width: 100 }}
          >
            <Option value="input">{t('page.wizard.step2Input')}</Option>
            <Option value="number">{t('page.wizard.step2Number')}</Option>
            <Option value="date">{t('page.wizard.step2Date')}</Option>
            <Option value="dateRange">{t('page.wizard.step2DateRange')}</Option>
            <Option value="select">{t('page.wizard.step2Select')}</Option>
            <Option value="textarea">{t('page.wizard.step2Textarea')}</Option>
          </Select>
        ) : '-'
      )
    }
  ]

  // 统计信息
  const searchCount = columns.filter(c => c.inSearch).length
  const tableCount = columns.filter(c => c.inTable).length
  const formCount = columns.filter(c => c.inForm).length

  return (
    <div>
      <Card 
        title={`${t('page.wizard.step2ColumnConfig')} - ${t('page.wizard.step2TableName')}: ${selectedTables[0] || '-'}`}
        extra={
          <Space>
            <Text>{t('page.wizard.step2SearchColumn')}: <Tag color="blue">{searchCount}</Tag></Text>
            <Text>{t('page.wizard.step2TableColumn')}: <Tag color="green">{tableCount}</Tag></Text>
            <Text>{t('page.wizard.step2FormField')}: <Tag color="orange">{formCount}</Tag></Text>
          </Space>
        }
      >
        <Table
          dataSource={columns}
          columns={columnsTable}
          rowKey="columnName"
          size="small"
          loading={loading}
          pagination={false}
        />
      </Card>
      
      <Card title={t('page.wizard.step2ConfigHint')} style={{ marginTop: 16 }}>
        <Space direction="vertical">
          <Text type="secondary">
            • <strong>{t('page.wizard.step2SearchColumn')}</strong>：{t('page.wizard.step2HintSearch')}
          </Text>
          <Text type="secondary">
            • <strong>{t('page.wizard.step2TableColumn')}</strong>：{t('page.wizard.step2HintTable')}
          </Text>
          <Text type="secondary">
            • <strong>{t('page.wizard.step2FormField')}</strong>：{t('page.wizard.step2HintForm')}
          </Text>
          <Text type="secondary">
            • <strong>{t('page.wizard.step2FormComponent')}</strong>：{t('page.wizard.step2HintComponent')}
          </Text>
        </Space>
      </Card>
    </div>
  )
}

export default Step3ColumnConfig
