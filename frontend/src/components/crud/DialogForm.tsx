import React from 'react'
import { Modal, Form, Input, Select, DatePicker, InputNumber, Switch } from 'antd'
import type { FormProps } from 'antd'

const { Option } = Select

interface DialogFormProps<T> {
  open: boolean
  title: string
  form: ReturnType<typeof Form.useForm>[0]
  onOk: () => void
  onCancel: () => void
  fields: Array<{
    name: string
    label: string
    type: 'input' | 'number' | 'date' | 'dateTime' | 'select' | 'textarea' | 'switch'
    options?: Array<{ label: string; value: any }>
    required?: boolean
    disabled?: boolean
  }>
  width?: number
  loading?: boolean
}

function DialogForm<T extends { [key: string]: any }>({
  open,
  title,
  form,
  onOk,
  onCancel,
  fields,
  width = 500,
  loading = false
}: DialogFormProps<T>) {
  const renderField = (field: typeof fields[0]) => {
    switch (field.type) {
      case 'input':
        return <Input />;
      case 'number':
        return <InputNumber style={{ width: '100%' }} />;
      case 'date':
        return <DatePicker style={{ width: '100%' }} />;
      case 'dateTime':
        return <DatePicker showTime style={{ width: '100%' }} />;
      case 'select':
        return (
          <Select>
            {field.options?.map(opt => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        );
      case 'textarea':
        return <Input.TextArea rows={4} />;
      case 'switch':
        return <Switch />;
      default:
        return <Input />;
    }
  }

  return (
    <Modal
      title={title}
      open={open}
      onOk={onOk}
      onCancel={onCancel}
      width={width}
      confirmLoading={loading}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
      >
        {fields.map(field => (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            valuePropName={field.type === 'switch' ? 'checked' : 'value'}
            rules={[{ required: field.required, message: `请输入${field.label}` }]}
          >
            {renderField(field)}
          </Form.Item>
        ))}
      </Form>
    </Modal>
  )
}

export default DialogForm
