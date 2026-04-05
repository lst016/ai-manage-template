import React, { useState } from 'react'
import { Form, Button, DatePicker, InputNumber, Select, Space } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker

/**
 * 查询字段定义
 */
interface SearchColumn {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password'
  placeholder?: string
  defaultValue?: any
  options?: { label: string; value: any }[]  // select 专用
  // 搜索相关
  operator?: 'eq' | 'like' | 'gt' | 'lt' | 'between' | 'in' | 'ge' | 'le' | 'ne' | 'notLike' | 'notIn' | 'isNull' | 'isNotNull'
  // 多字段组合
  group?: string  // 组合分组
  groupOperator?: 'and' | 'or'  // 组内关系
}

/**
 * 查询条件
 */
export interface QueryCondition {
  field: string
  operator: string
  value: any
  value2?: any  // 用于 BETWEEN 的第二个值
}

interface SearchBarProps {
  columns: SearchColumn[]
  onSearch: (conditions: QueryCondition[]) => void
  loading?: boolean
  layout?: 'inline' | 'horizontal' | 'grid'
}

/**
 * 根据字段类型获取默认操作符
 */
function getDefaultOperator(type: string, col: SearchColumn): string {
  if (col.operator) return col.operator
  
  switch (type) {
    case 'input':
      return 'like'
    case 'number':
      return 'eq'
    case 'date':
      return 'eq'
    case 'dateRange':
      return 'dateRange'
    case 'select':
      return 'eq'
    default:
      return 'eq'
  }
}

/**
 * 日期范围选择组件
 */
function DateRangePickerField({ 
  value, 
  onChange, 
  placeholder 
}: { 
  value?: [Dayjs | null, Dayjs | null] | [string, string]
  onChange: (value: any) => void
  placeholder?: string
}) {
  const [dates, setDates] = useState<[Dayjs | null, Dayjs | null] | null>(null)

  const handleChange = (values: [Dayjs | null, Dayjs | null] | null) => {
    setDates(values)
    if (values && values[0] && values[1]) {
      onChange({
        begin: values[0].format('YYYY-MM-DD'),
        end: values[1].format('YYYY-MM-DD')
      })
    } else {
      onChange(null)
    }
  }

  return (
    <RangePicker 
      value={dates}
      onChange={handleChange}
      placeholder={placeholder || ['开始日期', '结束日期']}
      style={{ width: '100%' }}
    />
  )
}

function renderFormItem(col: SearchColumn, allColumns: SearchColumn[]) {
  switch (col.type) {
    case 'input':
      return <Input placeholder={col.placeholder || `请输入${col.title}`} />
    case 'password':
      return <Input.Password placeholder={col.placeholder || `请输入${col.title}`} />
    case 'select':
      return (
        <Select allowClear placeholder={col.placeholder || `请选择${col.title}`}>
          {col.options?.map(opt => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      )
    case 'date':
      return (
        <DatePicker 
          style={{ width: '100%' }} 
          placeholder={col.placeholder || `请选择${col.title}`}
          onChange={(date: Dayjs | null, dateString: string) => {
            // Store the date string for the form
          }}
        />
      )
    case 'dateRange':
      return (
        <DateRangePickerField 
          placeholder={col.placeholder ? [col.placeholder.split(',')[0], col.placeholder.split(',')[1]] : undefined}
        />
      )
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={col.placeholder || `请输入${col.title}`} />
    default:
      return <Input placeholder={col.placeholder || `请输入${col.title}`} />
  }
}

/**
 * SearchBar 组件
 * 支持多字段组合搜索、模糊匹配、精确匹配、范围查询
 */
function SearchBar({ columns, onSearch, loading, layout = 'inline' }: SearchBarProps) {
  const [form] = Form.useForm()
  const [expanded, setExpanded] = useState(false)

  // 将表单值转换为查询条件数组
  const transformValuesToConditions = (values: Record<string, any>): QueryCondition[] => {
    const conditions: QueryCondition[] = []

    Object.entries(values).forEach(([field, value]) => {
      // 跳过空值
      if (value === undefined || value === '' || value === null) {
        return
      }

      const col = columns.find(c => c.field === field)
      if (!col) return

      const operator = getDefaultOperator(col.type, col)

      // 处理日期范围 - value 已经是 { begin, end } 格式
      if (col.type === 'dateRange') {
        if (value && value.begin) {
          conditions.push({
            field,
            operator: 'dateRange',
            value: {
              begin: value.begin,
              end: value.end || value.begin
            }
          })
        }
        return
      }

      // 处理其他类型
      if (operator === 'between' && typeof value === 'object' && 'begin' in value) {
        // BETWEEN 类型，两个值分开传递
        conditions.push({
          field,
          operator,
          value: value.begin,
          value2: value.end
        })
      } else {
        conditions.push({
          field,
          operator,
          value
        })
      }
    })

    return conditions
  }

  const handleSearch = () => {
    const values = form.getFieldsValue()
    const conditions = transformValuesToConditions(values)
    onSearch(conditions)
  }

  const handleReset = () => {
    form.resetFields()
    onSearch([])
  }

  // 显示的列（支持展开/收起）
  const displayColumns = expanded ? columns : columns.slice(0, 4)

  return (
    <Form
      form={form}
      layout={layout}
      style={{ marginBottom: 16 }}
      initialValues={columns.reduce((acc, col) => {
        if (col.defaultValue !== undefined) {
          acc[col.field] = col.defaultValue
        }
        return acc
      }, {} as Record<string, any>)}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>
        {displayColumns.map(col => (
          <Form.Item 
            key={col.field} 
            name={col.field} 
            label={col.title}
            style={{ marginBottom: 8, minWidth: 180 }}
          >
            {renderFormItem(col, columns)}
          </Form.Item>
        ))}
        
        <Form.Item style={{ marginBottom: 8 }}>
          <Space>
            <Button type="primary" onClick={handleSearch} loading={loading}>
              查询
            </Button>
            <Button onClick={handleReset}>
              重置
            </Button>
            {columns.length > 4 && (
              <Button type="link" onClick={() => setExpanded(!expanded)}>
                {expanded ? '收起' : '展开'}
              </Button>
            )}
          </Space>
        </Form.Item>
      </div>
    </Form>
  )
}

export { SearchBar, type SearchColumn, type QueryCondition }
export default SearchBar
