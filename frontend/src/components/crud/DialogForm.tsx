import React, { useState, useEffect, useCallback } from 'react'
import { Modal, Form, Input, Select, DatePicker, InputNumber, Upload } from 'antd'
import type { Rule } from 'antd/es/form'
import { PlusOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd/es/upload'

const { RangePicker } = DatePicker
const { TextArea } = Input

// 扩展的 FormColumn 类型
interface FormColumn {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password' | 'image' | 'textarea' | 'enum'
  required?: boolean
  // 校验规则
  rules?: {
    required?: boolean
    pattern?: string | RegExp
    min?: number
    max?: number
    minLength?: number
    maxLength?: number
    validator?: (value: any) => Promise<void>
    message?: string  // 自定义错误消息
  }[]
  // 联动配置
  dependencies?: string[]  // 依赖字段，值变化时触发验证
  // 级联下拉
  cascade?: {
    field: string  // 联动字段
    options: Record<string, { label: string; value: any }[]>  // 联动选项
  }
  // 动态显示
  visible?: boolean  // 是否显示
  displayWhen?: { field: string; value: any }[]  // 满足条件时显示
  // 其他
  placeholder?: string
  options?: { label: string; value: any; disabled?: boolean }[]
  defaultValue?: any
}

interface DialogFormProps {
  visible: boolean
  title: string
  columns: FormColumn[]
  initialValues?: Record<string, any>
  onOk: (values: Record<string, any>) => void
  onCancel: () => void
  loading?: boolean
  onValuesChange?: (changedValues: Record<string, any>, allValues: Record<string, any>) => void
}

function renderFormItem(col: FormColumn) {
  switch (col.type) {
    case 'input':
      return <Input placeholder={col.placeholder || `请输入${col.title}`} />
    case 'password':
      return <Input.Password placeholder={col.placeholder || `请输入${col.title}`} />
    case 'textarea':
      return <TextArea placeholder={col.placeholder || `请输入${col.title}`} rows={4} />
    case 'select':
      return (
        <Select allowClear placeholder={col.placeholder || `请选择${col.title}`}>
          {col.options?.map(opt => (
            <Select.Option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      )
    case 'enum':
      // enum 类型：类似 select 但用于枚举值
      return (
        <Select allowClear placeholder={col.placeholder || `请选择${col.title}`}>
          {col.options?.map(opt => (
            <Select.Option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      )
    case 'date':
      return <DatePicker style={{ width: '100%' }} placeholder={col.placeholder || `请选择${col.title}`} />
    case 'dateRange':
      return <RangePicker style={{ width: '100%' }} />
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={col.placeholder || `请输入${col.title}`} />
    case 'image':
      // 图片上传
      const uploadProps: UploadProps = {
        name: 'file',
        listType: 'picture-card',
        maxCount: 1,
        beforeUpload: () => false, // 阻止自动上传，由表单处理
      }
      return (
        <Upload {...uploadProps}>
          <div>
            <PlusOutlined />
            <div style={{ marginTop: 8 }}>上传图片</div>
          </div>
        </Upload>
      )
    default:
      return <Input placeholder={col.placeholder || `请输入${col.title}`} />
  }
}

function DialogForm({
  visible,
  title,
  columns,
  initialValues,
  onOk,
  onCancel,
  loading = false,
  onValuesChange
}: DialogFormProps) {
  const [form] = Form.useForm()

  // 级联下拉的选项状态（用于动态更新）
  const [cascadeOptions, setCascadeOptions] = useState<Record<string, { label: string; value: any }[]>>({})

  useEffect(() => {
    if (visible) {
      // 重置级联选项
      setCascadeOptions({})
      // 设置初始值
      const defaultValues: Record<string, any> = {}
      columns.forEach(col => {
        if (col.defaultValue !== undefined) {
          defaultValues[col.field] = col.defaultValue
        }
      })
      form.setFieldsValue({ ...defaultValues, ...(initialValues || {}) })
    }
  }, [visible, initialValues, columns, form])

  // 构建 Ant Design 校验规则
  const buildRules = useCallback((column: FormColumn): Rule[] => {
    const rules: Rule[] = []

    if (column.required) {
      rules.push({
        required: true,
        message: column.rules?.find(r => r?.message)?.message || `${column.title}不能为空`
      })
    }

    if (column.rules) {
      column.rules.forEach(rule => {
        if (!rule) return

        if (rule.required) {
          rules.push({
            required: true,
            message: rule.message || `${column.title}不能为空`
          })
        }

        if (rule.pattern) {
          rules.push({
            pattern: rule.pattern instanceof RegExp
              ? rule.pattern
              : new RegExp(rule.pattern as string),
            message: rule.message || `格式不正确`
          })
        }

        if (rule.minLength) {
          rules.push({
            min: rule.minLength,
            message: rule.message || `最少${rule.minLength}个字符`
          })
        }

        if (rule.maxLength) {
          rules.push({
            max: rule.maxLength,
            message: rule.message || `最多${rule.maxLength}个字符`
          })
        }

        if (rule.min !== undefined) {
          rules.push({
            min: rule.min,
            message: rule.message || `值不能小于${rule.min}`
          })
        }

        if (rule.max !== undefined) {
          rules.push({
            max: rule.max,
            message: rule.message || `值不能大于${rule.max}`
          })
        }

        if (rule.validator) {
          rules.push({
            validator: rule.validator
          })
        }
      })
    }

    return rules
  }, [])

  // 处理值变化（联动逻辑）
  const handleValuesChange = useCallback((changedValues: Record<string, any>, allValues: Record<string, any>) => {
    // 级联下拉：根据父级值更新子级选项
    Object.entries(changedValues).forEach(([field, value]) => {
      const column = columns.find(c => c.field === field)
      if (column?.cascade) {
        const childOptions = column.cascade.options[value as string] || []
        // 更新级联选项状态
        setCascadeOptions(prev => ({
          ...prev,
          [column.cascade!.field]: childOptions
        }))
        // 清空子级字段值
        if (column.cascade.field in form.getFieldsValue()) {
          form.setFieldsValue({ [column.cascade.field]: undefined })
        }
      }
    })

    onValuesChange?.(changedValues, allValues)
  }, [columns, form, onValuesChange])

  // 动态显示判断
  const shouldShow = useCallback((column: FormColumn): boolean => {
    // 如果 visible 明确为 false，则不显示
    if (column.visible === false) {
      return false
    }

    // 如果没有 displayWhen 条件，默认显示
    if (!column.displayWhen || column.displayWhen.length === 0) {
      return true
    }

    // 检查所有条件是否满足
    const allValues = form.getFieldsValue()
    return column.displayWhen.every(condition => {
      const currentValue = allValues[condition.field]
      // 支持多个值的匹配
      if (Array.isArray(condition.value)) {
        return condition.value.includes(currentValue)
      }
      return currentValue === condition.value
    })
  }, [form])

  // 获取字段的选项（支持级联）
  const getFieldOptions = useCallback((column: FormColumn): { label: string; value: any }[] | undefined => {
    // 如果有级联选项，使用级联选项
    if (column.cascade) {
      return cascadeOptions[column.field]
    }
    return column.options
  }, [cascadeOptions])

  // 处理确定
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
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        onValuesChange={handleValuesChange}
      >
        {columns.filter(shouldShow).map(col => (
          <Form.Item
            key={col.field}
            name={col.field}
            label={col.title}
            rules={buildRules(col)}
            dependencies={col.dependencies}
            valuePropName={col.type === 'image' ? 'fileList' : undefined}
            getValueProps={col.type === 'image' ? (value: any) => ({ fileList: value ? [{ uid: '-1', url: value, status: 'done' }] : [] }) : undefined}
          >
            {/* 如果有级联配置，使用动态选项渲染 */}
            {col.cascade ? (
              <Select allowClear placeholder={col.placeholder || `请选择${col.title}`}>
                {(cascadeOptions[col.field] || []).map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>
                    {opt.label}
                  </Select.Option>
                ))}
              </Select>
            ) : (
              renderFormItem(col)
            )}
          </Form.Item>
        ))}
      </Form>
    </Modal>
  )
}

export default DialogForm
