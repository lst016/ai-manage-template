import React from 'react'
import { Form, Button, DatePicker, InputNumber, Select } from 'antd'
import type { Dayjs } from 'dayjs'

const { RangePicker } = DatePicker

interface SearchColumn {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password'
  options?: { label: string; value: any }[]
  defaultValue?: any
}

interface SearchBarProps {
  columns: SearchColumn[]
  onSearch: (values: Record<string, any>) => void
  loading?: boolean
  layout?: 'inline' | 'horizontal' | 'grid'
}

function renderFormItem(col: SearchColumn) {
  switch (col.type) {
    case 'input':
      return <Input placeholder={`请输入${col.title}`} />
    case 'password':
      return <Input.Password placeholder={`请输入${col.title}`} />
    case 'select':
      return (
        <Select allowClear placeholder={`请选择${col.title}`}>
          {col.options?.map(opt => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      )
    case 'date':
      return <DatePicker style={{ width: '100%' }} placeholder={`请选择${col.title}`} />
    case 'dateRange':
      return <RangePicker style={{ width: '100%' }} />
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={`请输入${col.title}`} />
    default:
      return <Input placeholder={`请输入${col.title}`} />
  }
}

function SearchBar({ columns, onSearch, layout = 'inline' }: SearchBarProps) {
  const [form] = Form.useForm()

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
      {columns.map(col => (
        <Form.Item key={col.field} name={col.field} label={col.title}>
          {renderFormItem(col)}
        </Form.Item>
      ))}
      <Form.Item style={{ marginBottom: 0 }}>
        <Button type="primary" onClick={() => onSearch(form.getFieldsValue())}>
          查询
        </Button>
        <Button
          style={{ marginLeft: 8 }}
          onClick={() => {
            form.resetFields()
            onSearch({})
          }}
        >
          重置
        </Button>
      </Form.Item>
    </Form>
  )
}

export default SearchBar
