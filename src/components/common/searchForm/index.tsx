import { useRef, useState, useCallback, useImperativeHandle, useActionState, startTransition } from 'react'
import { Button, Space } from 'antd'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { useTranslation } from '@/hooks/useTranslation'
import CustomForm from '@/components/common/form'
import type { CustomFormRef } from '@/components/common/form'
import type { Form as FormTypes } from '@/types'
import './index.scss'

export interface SearchFormRef {
  formRef: React.RefObject<CustomFormRef | null>
  get searchFormData(): Record<string, unknown>
  get searchData(): Record<string, unknown>
  validateForm: () => Promise<boolean>
  resetForm: () => void
  columns: FormTypes.BaseFormItemConfig[]
}

export interface SearchFormProps {
  ref?: React.Ref<SearchFormRef>
  columns: FormTypes.BaseFormItemConfig[] | ((data: { searchFormData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])
  defaultValues?: Record<string, unknown>
  search?: () => void | Promise<void>
  reset?: () => void
  extraSearchData?: Record<string, unknown>
  onSearchDataChange?: (data: Record<string, unknown>) => void
  leftButtons?: React.ReactNode
  rightButtons?: React.ReactNode
  extraButtons?: React.ReactNode
  settingIcon?: React.ReactNode
}

function SearchForm({
  ref,
  columns: columnsProp,
  defaultValues = {},
  search: onSearchProp,
  reset: onResetProp,
  extraSearchData = {},
  onSearchDataChange,
  leftButtons,
  rightButtons,
  extraButtons,
  settingIcon
}: SearchFormProps) {
  const formRef = useRef<CustomFormRef | null>(null)
  const [isCollapse, setIsCollapse] = useState(false)

  const queryText = useTranslation('searchForm.query')
  const resetText = useTranslation('searchForm.reset')
  const expandText = useTranslation('searchForm.expand')
  const collapseText = useTranslation('searchForm.collapse')
  const [, searchAction, isPending] = useActionState(async (_prev: null) => {
    const ok = await formRef.current?.validateForm()
    if (onSearchProp && ok) await onSearchProp()
    return null
  }, null)

  const getFormData = useCallback(() => {
    if (!formRef.current) return {}
    const fd = formRef.current.formData
    return typeof fd === 'object' && fd !== null ? fd : {}
  }, [])

  const searchFormData = { ...getFormData(), ...extraSearchData }

  const resolvedColumns = typeof columnsProp === 'function'
    ? columnsProp({ searchFormData })
    : columnsProp
  const columns = Array.isArray(resolvedColumns) ? resolvedColumns : []

  const onValuesChange = useCallback(
    (_changedValues: unknown, allValues: unknown) => {
      const v =
        typeof allValues === 'object' && allValues !== null ? (allValues as Record<string, unknown>) : {}
      const fd = { ...v, ...extraSearchData }
      const sd = columns.reduce<Record<string, unknown>>((acc, col) => {
        if (col.field in fd) acc[col.field] = fd[col.field]
        return acc
      }, {})
      onSearchDataChange?.(sd)
    },
    [columns, extraSearchData, onSearchDataChange]
  )

  useImperativeHandle(
    ref,
    () => ({
      formRef,
      get searchFormData() {
        return { ...getFormData(), ...extraSearchData }
      },
      get searchData() {
        const fd = { ...getFormData(), ...extraSearchData }
        return columns.reduce<Record<string, unknown>>((acc, col) => {
          if (col.field in fd) acc[col.field] = fd[col.field]
          return acc
        }, {})
      },
      validateForm: () => (formRef.current?.validateForm() ?? Promise.resolve(false)),
      resetForm: () => formRef.current?.resetForm(),
      get columns() {
        return columns
      }
    }),
    [columns, extraSearchData, getFormData]
  )

  const onReset = useCallback(() => {
    formRef.current?.resetForm()
    onResetProp?.()
  }, [onResetProp])

  return (
    <div className="search-form-container">
      <div className={`search-form-area ${isCollapse ? 'search-form-hide' : ''}`}>
        <CustomForm
          ref={formRef}
          columns={columns}
          defaultValues={defaultValues}
          onValuesChange={onValuesChange}
          inline
        />
      </div>
      <div className="search-form-buttons">
        <div>{leftButtons}</div>
        <div className="search-form-buttons-right">
          {rightButtons && <span style={{ marginRight: 12 }}>{rightButtons}</span>}
          <Space>
              <Button
                type="primary"
                loading={isPending}
                onClick={() => startTransition(() => searchAction())}
              >
                {queryText}
              </Button>
              <Button onClick={onReset}>{resetText}</Button>
              {settingIcon}
              <span
                className="search-form-collapse"
                onClick={() => setIsCollapse((v) => !v)}
              >
                {isCollapse ? expandText : collapseText}
                {isCollapse ? <DownOutlined /> : <UpOutlined />}
              </span>
              {extraButtons}
            </Space>
        </div>
      </div>
    </div>
  )
}

export default SearchForm
