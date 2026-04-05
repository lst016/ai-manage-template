import { useState, useEffect, useRef, useCallback } from 'react'
import { Table, Form, Input, Button, Space, DatePicker, Select, Card } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { FormInstance } from 'antd/es/form'
import type { TableColumn, BaseFormItemConfig } from '@/types'
import dayjs from 'dayjs'
import axios from 'axios'
import './index.scss'

const { RangePicker } = DatePicker

interface CrudTableProps {
  /** 搜索字段配置 */
  searchColumns?: BaseFormItemConfig[]
  /** 表格列配置 */
  tableColumns?: TableColumn[]
  /** 数据请求路径（相对路径，如 /dynamic/query） */
  requestPath: string
  /** 是否初始化时自动查询 */
  initQuery?: boolean
  /** 处理搜索数据（可用于转换格式） */
  processSearchData?: (data: Record<string, any>) => any
  /** 搜索表单默认值 */
  initialValues?: Record<string, any>
  /** 额外的查询参数 */
  extraParams?: Record<string, any>
  /** 分页配置 */
  pagination?: false | {
    current?: number
    pageSize?: number
    total?: number
    onChange?: (current: number, pageSize: number) => void
  }
}

interface DataItem {
  [key: string]: any
}

export default function CrudTable({
  searchColumns = [],
  tableColumns = [],
  requestPath,
  initQuery = false,
  processSearchData,
  initialValues = {},
  extraParams = {},
  pagination = { current: 1, pageSize: 10 }
}: CrudTableProps) {
  const [form] = Form.useForm()
  const [data, setData] = useState<DataItem[]>([])
  const [loading, setLoading] = useState(false)
  const [current, setCurrent] = useState(pagination === false ? 0 : (pagination.current || 1))
  const [pageSize, setPageSize] = useState(pagination === false ? 0 : (pagination.pageSize || 10))
  const [total, setTotal] = useState(0)
  const tableRef = useRef<{ search: () => void }>(null)

  // 暴露 search 方法
  useEffect(() => {
    if (tableRef.current) {
      (tableRef.current as any).search = handleSearch
    }
  }, [current, pageSize])

  // 初始化查询
  useEffect(() => {
    if (initQuery) {
      handleSearch()
    }
  }, [])

  // 渲染搜索表单项
  const renderFormItem = (config: BaseFormItemConfig) => {
    const { field, type, attrs = {} } = config
    
    const commonProps = {
      placeholder: attrs.placeholder || `请输入${config.title}`,
    }

    switch (type) {
      case 'input':
      case 'text':
        return <Input {...commonProps} />

      case 'number':
        return <Input type="number" {...commonProps} />

      case 'date':
        return <DatePicker style={{ width: '100%' }} {...commonProps} />

      case 'dateTime':
        return <DatePicker showTime style={{ width: '100%' }} {...commonProps} />

      case 'dateRange':
        return <RangePicker style={{ width: '100%' }} {...commonProps} />

      case 'select':
        return (
          <Select {...commonProps}>
            {attrs.options?.map((opt: any) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        )

      default:
        return <Input {...commonProps} />
    }
  }

  // 构建查询参数
  const buildQueryParams = useCallback(() => {
    const searchData = form.getFieldsValue()
    
    let queryData = {
      ...searchData,
      ...extraParams,
    }

    // 处理日期范围
    Object.keys(queryData).forEach(key => {
      const value = queryData[key]
      if (dayjs.isDayjs(value)) {
        queryData[key] = value.format('YYYY-MM-DD HH:mm:ss')
      }
    })

    // 如果有处理函数，调用它
    if (processSearchData) {
      queryData = processSearchData(queryData)
    }

    return queryData
  }, [form, extraParams, processSearchData])

  // 执行查询
  const handleSearch = useCallback(async () => {
    setLoading(true)
    try {
      const queryData = buildQueryParams()
      
      const response = await axios.post(`/api${requestPath}`, {
        ...queryData,
        page: current,
        pageSize: pageSize,
      })

      const result = response.data
      
      if (result.code === 0) {
        setData(result.data?.records || result.data || [])
        setTotal(result.data?.total || 0)
      } else {
        console.error('查询失败:', result.message)
      }
    } catch (error) {
      console.error('查询出错:', error)
    } finally {
      setLoading(false)
    }
  }, [requestPath, current, pageSize, buildQueryParams])

  // 重置
  const handleReset = () => {
    form.resetFields()
    handleSearch()
  }

  // 分页变化
  const handlePageChange = (newCurrent: number, newPageSize: number) => {
    setCurrent(newCurrent)
    setPageSize(newPageSize)
    if (pagination !== false && pagination?.onChange) {
      pagination.onChange(newCurrent, newPageSize)
    }
  }

  // 构建表格列
  const columns: ColumnsType<DataItem> = tableColumns.map(col => ({
    key: col.dataIndex,
    title: col.title,
    dataIndex: col.dataIndex,
    width: col.width,
    render: col.render || undefined,
  }))

  // 生成搜索表单
  const formItems = searchColumns.map(config => ({
    name: config.field,
    label: config.title,
    children: renderFormItem(config),
    rules: config.rules,
  }))

  return (
    <div className="crud-table">
      {/* 搜索区域 */}
      {formItems.length > 0 && (
        <Card size="small" className="search-card">
          <Form
            form={form}
            layout="inline"
            initialValues={initialValues}
            className="search-form"
          >
            {formItems.map((item, index) => (
              <Form.Item
                key={item.name as string}
                name={item.name}
                label={item.label}
                rules={item.rules}
              >
                {item.children}
              </Form.Item>
            ))}
            <Form.Item>
              <Space>
                <Button type="primary" onClick={handleSearch}>
                  查询
                </Button>
                <Button onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      )}

      {/* 表格区域 */}
      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="id"
        scroll={{ x: 'max-content' }}
        pagination={
          pagination === false
            ? false
            : {
                current,
                pageSize,
                total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条`,
                onChange: handlePageChange,
              }
        }
      />
    </div>
  )
}

// 暴露 search 方法
;(CrudTable as any).prototype = {
  search: () => {}
}
