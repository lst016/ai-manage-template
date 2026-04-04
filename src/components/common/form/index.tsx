import { Form, Row, Col, Tooltip, Button, message } from 'antd'
import { QuestionCircleOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useCallback, useImperativeHandle, useEffect, useMemo } from 'react'
import type { FormProps } from 'antd'
import type { Form as FormTypes } from '@/types'
import { FormNestedGroup } from './FormNestedGroup'
import {
  flattenColumns,
  DEFAULT_COL,
  computeLabelWidth,
  getWatchedFields,
  getFieldLabel as getFieldLabelUtil,
  normalizeItemRules,
  getBaseComp
} from './formUtils'
import './index.scss'

export interface CustomFormRef {
  formData: Record<string, unknown>
  validateForm: () => Promise<boolean>
  resetForm: () => void
  updateFormValue: (keyValue: Record<string, unknown>) => void
}

interface CustomFormProps extends Omit<FormProps, 'children'> {
  ref?: React.Ref<CustomFormRef>
  columns: FormTypes.BaseFormItemConfig[]
  defaultValues?: Record<string, unknown>
  inline?: boolean
  labelWidth?: number | string
  labelAlign?: 'left' | 'right'
  colSpan?: object
  noLabel?: boolean
  autoLabelWidth?: boolean
  children?: React.ReactNode
}

interface FieldControlWrapperProps {
  value?: unknown
  onChange?: (v: unknown) => void
  renderContent: (control: { value?: unknown; onChange?: (v: unknown) => void }) => React.ReactNode
  isDependencyField?: boolean
  formItem: FormTypes.BaseFormItemConfig
  handleCustomClick: (formItem: FormTypes.BaseFormItemConfig) => void
}

function FieldControlWrapper(props: FieldControlWrapperProps) {
  const { value, onChange, renderContent, isDependencyField, formItem, handleCustomClick } = props
  const control = { value, onChange }
  return (
    <div
      style={{ width: '100%' }}
      {...(isDependencyField ? { onClick: () => handleCustomClick(formItem) } : {})}
    >
      {renderContent(control)}
    </div>
  )
}

function CustomFormInner({
  ref,
  columns,
  defaultValues = {},
  inline = false,
  labelWidth = 'auto',
  labelAlign = 'right',
  colSpan: colSpanProp,
  noLabel = false,
  autoLabelWidth = false,
  children,
  ...formProps
}: CustomFormProps) {
  const [form] = Form.useForm()
  const flatColumns = useMemo(() => flattenColumns(columns), [columns])
  const watchedFields = useMemo(() => getWatchedFields(flatColumns), [flatColumns])
  const watchedVal = Form.useWatch(watchedFields.length ? watchedFields : [], form)
  const watchedValuesObj = useMemo(() => {
    const arr = Array.isArray(watchedVal) ? watchedVal : watchedVal != null ? [watchedVal] : []
    return watchedFields.reduce<Record<string, unknown>>((o, f, i) => ({ ...o, [f]: arr[i] }), {})
  }, [watchedFields, watchedVal])

  const getColSpan = useCallback((formItem: FormTypes.BaseFormItemConfig) => {
    const type = (formItem.type ?? 'input') as string
    const Comp = getBaseComp(type) as { initColSpan?: () => unknown } | undefined
    return (typeof Comp?.initColSpan === 'function' ? Comp.initColSpan() : DEFAULT_COL) as Record<string, number>
  }, [])

  const getFieldLabel = useCallback(
    (depField: string) => getFieldLabelUtil(flatColumns, depField),
    [flatColumns]
  )

  const clearDependentFields = useCallback(
    (changedField: string) => {
      flatColumns.forEach((item) => {
        if (item.dependencies?.includes(changedField)) {
          const type = (item.type ?? 'input') as string
          const Comp = getBaseComp(type)
          const def = (Comp as any)?.defaultValue ?? undefined
          form.setFieldValue(item.field, def)
        }
      })
    },
    [flatColumns, form]
  )

  const setField = useCallback((field: string, value: unknown) => {
    form.setFieldValue(field, value)
  }, [form])

  const dependencyCheck = useCallback(
    (field: string) => {
      const col = flatColumns.find((c) => c.field === field)
      return (
        col?.dependencies?.every((dep) => {
          const v = watchedValuesObj[dep] ?? form.getFieldValue(dep)
          return v != null && v !== ''
        }) ?? true
      )
    },
    [flatColumns, watchedValuesObj, form]
  )

  const initFormValues = useCallback(() => {
    const next: Record<string, unknown> = {}
    flatColumns.forEach((item) => {
      if (item.dynamic) {
        const resolved = item.defaultValue !== undefined
          ? (typeof item.defaultValue === 'function'
            ? (item.defaultValue as () => unknown)()
            : item.defaultValue)
          : undefined
        next[item.field] = Array.isArray(resolved) ? resolved : []
        return
      }
      const type = (item.type ?? 'input') as string
      const Comp = getBaseComp(type)
      next[item.field] =
        (Comp as any)?.defaultValue ??
        (item.defaultValue !== undefined
          ? typeof item.defaultValue === 'function'
            ? (item.defaultValue as () => unknown)()
            : item.defaultValue
          : undefined)
    })
    const dynamicFields = new Set(flatColumns.filter(i => i.dynamic).map(i => i.field))
    const merged: Record<string, unknown> = { ...next }
    for (const [k, v] of Object.entries(defaultValues)) {
      merged[k] = dynamicFields.has(k) ? (Array.isArray(v) ? v : next[k]) : v
    }
    form.setFieldsValue(merged)
  }, [flatColumns, defaultValues, form])

  const resetForm = useCallback(() => {
    const initial: Record<string, unknown> = {}
    flatColumns.forEach((item) => {
      if (item.dynamic) {
        const resolved = item.defaultValue !== undefined
          ? (typeof item.defaultValue === 'function'
            ? (item.defaultValue as () => unknown)()
            : item.defaultValue)
          : undefined
        initial[item.field] = Array.isArray(resolved) ? resolved : []
        return
      }
      const type = (item.type ?? 'input') as string
      const Comp = getBaseComp(type)
      initial[item.field] =
        (Comp as any)?.defaultValue ??
        (item.defaultValue !== undefined
          ? typeof item.defaultValue === 'function'
            ? (item.defaultValue as () => unknown)()
            : item.defaultValue
          : undefined)
    })
    const dynamicFields2 = new Set(flatColumns.filter(i => i.dynamic).map(i => i.field))
    const vals: Record<string, unknown> = { ...initial }
    for (const [k, v] of Object.entries(defaultValues)) {
      vals[k] = dynamicFields2.has(k) ? (Array.isArray(v) ? v : initial[k]) : v
    }
    form.setFieldsValue(vals)
    form.resetFields()
  }, [flatColumns, defaultValues, form])

  const validateForm = useCallback((): Promise<boolean> => {
    return form.validateFields().then(() => true).catch(() => false)
  }, [form])

  const updateFormValue = useCallback((keyValue: Record<string, unknown>) => {
    form.setFieldsValue(keyValue)
  }, [form])

  useImperativeHandle(
    ref,
    () => {
      const o = { validateForm, resetForm, updateFormValue } as CustomFormRef
      Object.defineProperty(o, 'formData', { get: () => form.getFieldsValue(), enumerable: true })
      return o
    },
    [validateForm, resetForm, updateFormValue, form]
  )

  useEffect(() => {
    initFormValues()
  }, [])

  const handleCustomClick = useCallback(
    (formItem: FormTypes.BaseFormItemConfig) => {
      const unselected = formItem.dependencies?.find((dep) => {
        const v = watchedValuesObj[dep] ?? form.getFieldValue(dep)
        return v == null || v === ''
      })
      if (unselected) {
        message.warning(`请先选择 ${getFieldLabel(unselected)}`)
      }
    },
    [watchedValuesObj, form, getFieldLabel]
  )

  const visibleColumns = columns.filter((item) => !item.hide && item.visible !== false)
  const computedLabelWidth = useMemo(
    () => (autoLabelWidth ? computeLabelWidth(visibleColumns, { noLabel }) : undefined),
    [autoLabelWidth, noLabel, visibleColumns]
  )

  const renderItem = (formItem: FormTypes.BaseFormItemConfig, index: number) => {
    const type = (formItem.type ?? 'input') as string
    const field = formItem.field
    const ItemComponent = getBaseComp(type)
    const isDependencyField = Array.isArray(formItem.dependencies) && formItem.dependencies.length > 0
    const getCommonProps = (control?: { value?: unknown; onChange?: (v: unknown) => void }) => {
      const rawAttrs = (formItem.attrs ?? {}) as Record<string, unknown>
      const { extra: attrExtra, ...restAttrs } = rawAttrs
      return {
        attrs: {
          ...restAttrs,
          ...(noLabel ? { placeholder: rawAttrs.placeholder ?? formItem.title } : {})
        },
        value: control ? control.value : (watchedValuesObj[field] ?? form.getFieldValue(field)),
        onChange: (value: unknown) => {
          if (control) control.onChange?.(value)
          else form.setFieldValue(field, value)
          clearDependentFields(field)
        },
        extra: (attrExtra ?? formItem.extra) as object,
        dependencyCheck: dependencyCheck(field)
      }
    }
    const updateField = (key: string, value: unknown) => setField(key, value)

    const renderContent = (control?: { value?: unknown; onChange?: (v: unknown) => void }) => {
      const commonProps = getCommonProps(control)
      if (type === 'custom') {
        const renderFn = formItem.render as ((props: unknown) => React.ReactNode) | undefined
        if (typeof renderFn === 'function') {
          return renderFn({ ...commonProps, data: () => form.getFieldsValue(), updateField })
        }
        return formItem.render as React.ReactNode
      }
      if (!ItemComponent) return null
      const Comp = ItemComponent as React.ComponentType<Record<string, unknown>>
      return (
        <Comp
          {...commonProps}
          dependencyCheck={commonProps.dependencyCheck}
        />
      )
    }

    const rules = normalizeItemRules(formItem, type)

    const labelNode = (
      <span className={`custom-label label-${labelAlign}`}>
        {formItem.title}
        {formItem.tip && (
          <Tooltip title={formItem.tip} placement="top">
            <QuestionCircleOutlined className="question-tip-icon" style={{ marginLeft: 4 }} />
          </Tooltip>
        )}
      </span>
    )

    const colSpan = (formItem.colSpan as Record<string, number> | undefined) ?? getColSpan(formItem)

    if (formItem.dynamic) {
      const dynamicConfig = typeof formItem.dynamic === 'object' ? formItem.dynamic : {}
      const maxItems = dynamicConfig.max ?? Infinity
      const minItems = dynamicConfig.min ?? 0
      const addText = dynamicConfig.addText ?? '新增选项'
      const listRules = minItems > 0 ? [{
        validator: async (_: unknown, val: unknown[]) => {
          if (!Array.isArray(val) || val.length < minItems) {
            return Promise.reject(new Error(`至少需要 ${minItems} 项`))
          }
        }
      }] : undefined
      const dynamicEl = (
        <Form.Item
          key={index}
          label={noLabel ? undefined : labelNode}
          labelAlign={labelAlign}
          labelCol={computedLabelWidth != null ? { style: { width: computedLabelWidth } } : undefined}
          className={`label-${labelAlign}`}
        >
          <Form.List name={field} rules={listRules as any}>
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map(({ key, name }) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Form.Item name={name} style={{ flex: 1, marginBottom: 0 }} rules={rules}>
                      <FieldControlWrapper
                        renderContent={renderContent}
                        isDependencyField={isDependencyField}
                        formItem={formItem}
                        handleCustomClick={handleCustomClick}
                      />
                    </Form.Item>
                    {fields.length > minItems && (
                      <MinusCircleOutlined onClick={() => remove(name)} style={{ color: '#ff4d4f' }} />
                    )}
                  </div>
                ))}
                {fields.length < maxItems && (
                  <Button type="dashed" onClick={() => add((ItemComponent as any)?.defaultValue)} block icon={<PlusOutlined />}>
                    {addText}
                  </Button>
                )}
                <Form.ErrorList errors={errors} />
              </>
            )}
          </Form.List>
          {formItem.bottomTip && (
            typeof formItem.bottomTip === 'string'
              ? <div className="form-bottom-tip">{formItem.bottomTip}</div>
              : formItem.bottomTip.type === 'text'
                ? <div className="form-bottom-tip">{formItem.bottomTip.content}</div>
                : <div className="form-bottom-tip" dangerouslySetInnerHTML={{ __html: formItem.bottomTip.content }} />
          )}
        </Form.Item>
      )
      return inline ? <Col key={index} {...colSpan}>{dynamicEl}</Col> : dynamicEl
    }

    if (formItem.noFormItem) {
      const wrap = (
        <div
          key={index}
          className="form-pure-item"
          {...(isDependencyField ? { onClick: () => handleCustomClick(formItem) } : {})}
        >
          {renderContent()}
        </div>
      )
      return inline ? <Col key={index} {...colSpan}>{wrap}</Col> : wrap
    }

    const itemEl = (
      <Form.Item
        key={index}
        name={field}
        label={noLabel ? undefined : labelNode}
        rules={rules}
        labelAlign={labelAlign}
        labelCol={computedLabelWidth != null ? { style: { width: computedLabelWidth } } : undefined}
        className={`label-${labelAlign}`}
      >
        <FieldControlWrapper
          renderContent={renderContent}
          isDependencyField={isDependencyField}
          formItem={formItem}
          handleCustomClick={handleCustomClick}
        />
        {formItem.bottomTip && (
          typeof formItem.bottomTip === 'string'
            ? <div className="form-bottom-tip">{formItem.bottomTip}</div>
            : formItem.bottomTip.type === 'text'
              ? <div className="form-bottom-tip">{formItem.bottomTip.content}</div>
              : <div className="form-bottom-tip" dangerouslySetInnerHTML={{ __html: formItem.bottomTip.content }} />
        )}
      </Form.Item>
    )
    return inline ? <Col key={index} {...colSpan}>{itemEl}</Col> : itemEl
  }

  const leafItems = visibleColumns.filter(c => !c.children?.length)
  const groupItems = visibleColumns.filter(c => c.children?.length)

  const items = [
    ...leafItems.map((item, i) => renderItem(item, i)),
    ...(groupItems.length > 0 ? [
      <FormNestedGroup
        key="__nested__"
        columns={groupItems}
        depth={0}
        inline={inline}
        renderItem={renderItem}
      />
    ] : []),
  ]

  return (
    <div style={{ width: '100%' }}>
      <Form
        form={form}
        layout={inline ? 'inline' : 'horizontal'}
        className={inline ? 'common-form-inline' : 'common-form'}
        labelAlign={labelAlign}
        {...formProps}
      >
        {inline ? <Row gutter={[20, 4]}>{items}</Row> : items}
        {children}
      </Form>
    </div>
  )
}

export default CustomFormInner
