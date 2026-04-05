import React, { useEffect, useState } from 'react'
import { Card, Table, Checkbox, Select, Form, Tag, Space, Button, Input, message, Divider, Typography } from 'antd'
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
  const { datasourceId, selectedTable, searchColumns, tableColumns, formColumns, setSearchColumns, setTableColumns, setFormColumns } = useWizardStore()
  const [columns, setColumns] = useState<ColumnInfo[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (datasourceId && selectedTable) {
      loadColumns()
    } else {
      setColumns([])
    }
  }, [datasourceId, selectedTable])

  const loadColumns = async () => {
    if (!datasourceId || !selectedTable) return
    
    setLoading(true)
    try {
      const res = await getColumns(datasourceId, selectedTable)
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
        message.error(res.message || '加载列信息失败')
      }
    } catch (error) {
      message.error('加载列信息失败')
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
      title: '字段名', 
      dataIndex: 'columnName', 
      key: 'columnName',
      width: 150
    },
    { 
      title: '标题', 
      dataIndex: 'title', 
      key: 'title',
      width: 150
    },
    { 
      title: '类型', 
      dataIndex: 'columnType', 
      key: 'columnType',
      width: 120
    },
    { 
      title: '可空', 
      dataIndex: 'isNullable', 
      key: 'isNullable',
      width: 80,
      render: (v: string) => v === 'YES' ? '是' : '否'
    },
    { 
      title: '主键', 
      dataIndex: 'columnKey', 
      key: 'columnKey',
      width: 80,
      render: (v: string) => v === 'PRI' ? <Tag color="red">PRI</Tag> : ''
    },
    {
      title: '搜索栏',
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
      title: '表格列',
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
      title: '表单字段',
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
      title: '表单组件',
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
            <Option value="input">输入框</Option>
            <Option value="number">数字</Option>
            <Option value="date">日期</Option>
            <Option value="dateRange">日期范围</Option>
            <Option value="select">下拉选择</Option>
            <Option value="textarea">文本域</Option>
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
        title={`列配置 - 表: ${selectedTable}`}
        extra={
          <Space>
            <Text>搜索栏: <Tag color="blue">{searchCount}</Tag></Text>
            <Text>表格列: <Tag color="green">{tableCount}</Tag></Text>
            <Text>表单字段: <Tag color="orange">{formCount}</Tag></Text>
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
      
      <Card title="配置说明" style={{ marginTop: 16 }}>
        <Space direction="vertical">
          <Text type="secondary">
            • <strong>搜索栏</strong>：在搜索区域显示的字段，支持模糊搜索
          </Text>
          <Text type="secondary">
            • <strong>表格列</strong>：在数据列表中显示的列
          </Text>
          <Text type="secondary">
            • <strong>表单字段</strong>：在新增/编辑表单中显示的字段
          </Text>
          <Text type="secondary">
            • <strong>表单组件</strong>：根据数据类型自动推断，可手动调整
          </Text>
        </Space>
      </Card>
    </div>
  )
}

export default Step3ColumnConfig
