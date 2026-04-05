import React, { useEffect } from 'react'
import { Modal, Form, Input, Select, DatePicker, InputNumber } from 'antd'
import type { Rule } from 'antd/es/form'

const { RangePicker } = DatePicker

interface FormColumn {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password'
  required?: boolean
  options?: { label: string; value: any }[]
  rules?: Rule[]
}

interface DialogFormProps {
  visible: boolean
  title: string
  columns: FormColumn[]
  initialValues?: Record<string, any>
  onOk: (values: Record<string, any>) => void
  onCancel: () => void
  loading?: boolean
}

function renderFormItem(col: FormColumn) {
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

function DialogForm({
  visible,
  title,
  columns,
  initialValues,
  onOk,
  onCancel,
  loading = false
}: DialogFormProps) {
  const [form] = Form.useForm()

  useEffect(() => {
    if (visible) {
      form.setFieldsValue(initialValues || {})
    }
  }, [visible, initialValues])

  const handleOk = () => {
    form.validateFields().then(values => {
      onOk(values)
    })
  }

  return (
    <Modal
      open={visible}
      title={title}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={loading}
      destroyOnClose
      width={500}
    >
      <Form form={form} layout="vertical" preserve={false}>
        {columns.map(col => (
          <Form.Item
            key={col.field}
            name={col.field}
            label={col.title}
            rules={col.required ? [{ required: true, message: `请输入${col.title}` }] : col.rules}
          >
            {renderFormItem(col)}
          </Form.Item>
        ))}
      </Form>
    </Modal>
  )
}

export default DialogForm
