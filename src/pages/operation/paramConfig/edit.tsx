import { useRef, useState, useEffect, useCallback, useMemo } from 'react'
import { Button, Space, message } from 'antd'
import { definePageMeta } from '@/hooks'
import { useTabQuery } from '@/hooks/useTabContext'
import { navigateTo } from '@/utils/navigator'
import { rule } from '@/utils/formRulesUtil'
import CustomForm from '@/components/common/form'
import type { CustomFormRef } from '@/components/common/form'
import CompareModal from '@/components/common/compareModal'
import type { CompareModalRef } from '@/components/common/compareModal'
import type { Form as FormTypes } from '@/types'
import request from '@/request'
import { configRules } from './configRules'
import { nestColumnsWithPath } from './configRules/common'

definePageMeta({ path: 'operation/paramConfig/edit', title: '编辑参数', parent: 'operation/paramConfig', hidden: true, multiOpen: true })

const addTypeToLeaves = (cols: FormTypes.BaseFormItemConfig[]): FormTypes.BaseFormItemConfig[] =>
  cols.map(col => col.children?.length
    ? { ...col, children: addTypeToLeaves(col.children) }
    : { ...col, type: col.type ?? ('input' as FormTypes.FormItemType) }
  )

export default function ParamConfigEdit() {
  const query = useTabQuery()
  const mode = (query.mode ?? 'edit') as 'add' | 'edit'
  const configKey = query.key ?? ''
  const formRef = useRef<CustomFormRef>(null)
  const compareRef = useRef<CompareModalRef>(null)
  const [loading, setLoading] = useState(false)
  const [dataReady, setDataReady] = useState(mode === 'add')
  const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
  const [formData, setFormData] = useState<Record<string, unknown>>(mode === 'edit' ? { key: configKey } : {})

  const baseColumns: FormTypes.BaseFormItemConfig[] = useMemo(() => [
    { title: 'Key', field: 'key', type: 'autoComplete', isKey: true, rules: [rule.required()], attrs: { disabled: mode === 'edit', options: Object.keys(configRules).filter(k => k !== 'common').map(k => ({ label: k, value: k })) } },
    { title: '活动开始X天前', field: 'beforeDays', type: 'input', attrs: { type: 'number' }, rules: [rule.required()] },
    { title: '活动结束X天后', field: 'afterDays', type: 'input', attrs: { type: 'number' }, rules: [rule.required()] },
    { title: '等级', field: 'level', type: 'input', attrs: { type: 'number' }, rules: [rule.required()], bottomTip: '非超管只能看到等级为1的参数' },
    { title: '参数描述', field: 'description', type: 'input', attrs: { type: 'textarea' }, rules: [rule.required()] },
    { title: '参数', field: 'value', type: 'aceEditor' },
    { title: '类别', field: 'category', type: 'select', attrs: { extra: { type: 'remote', key: '/paramConfig/categories' } }, rules: [rule.required()] },
  ], [mode])

  const columns = useMemo(() => {
    const key = formData.key as string
    const ruleConfig = key ? configRules[key] : undefined
    if (!ruleConfig) return baseColumns
    const result = ruleConfig.columnProcess([], formData)
    const rawCols = Array.isArray(result) ? result : [result]
    const valueCol = baseColumns.find(c => c.field === 'value')!
    if (rawCols.length === 1 && rawCols[0].field === 'value') {
      return [
        ...baseColumns.filter(c => c.field !== 'value'),
        { ...valueCol, ...rawCols[0], type: rawCols[0].type ?? ('input' as FormTypes.FormItemType) },
      ]
    }
    const extraCols = addTypeToLeaves(nestColumnsWithPath(rawCols))
    return [
      ...baseColumns.filter(c => c.field !== 'value'),
      { ...valueCol, title: '参数', children: extraCols },
    ]
  }, [formData, baseColumns])

  useEffect(() => {
    if (mode !== 'edit' || !configKey) return
    request.post('/paramConfig/get', { key: configKey }).then((res: any) => {
      if (!res) return
      const raw = res as Record<string, unknown>
      const ruleConfig = configRules[raw.key as string]
      const processed = ruleConfig?.modelProcess ? ruleConfig.modelProcess(raw) : raw
      setDefaultValues(processed)
      setFormData(processed)
      setDataReady(true)
    })
  }, [mode, configKey])

  const handleValuesChange = useCallback((_: unknown, allValues: Record<string, unknown>) => {
    setFormData(allValues)
  }, [])

  const doSubmit = useCallback(async (submitData: Record<string, unknown>) => {
    setLoading(true)
    try {
      const api = mode === 'add' ? '/paramConfig/add' : '/paramConfig/modify'
      await request.post(api, submitData)
      message.success(mode === 'add' ? '新增成功' : '修改成功')
      navigateTo('/operation/paramConfig')
    } finally {
      setLoading(false)
    }
  }, [mode])

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validateForm()
    if (!valid) return
    const data = { ...formRef.current!.formData }
    const key = data.key as string
    const ruleConfig = key ? configRules[key] : undefined
    const submitData = ruleConfig?.outputDataProcess ? ruleConfig.outputDataProcess(data) : data
    if (mode === 'edit') {
      if (defaultValues.id !== undefined) submitData.id = defaultValues.id
      setPendingSubmit(submitData)
      setTimeout(() => compareRef.current?.open())
    } else {
      await doSubmit(submitData)
    }
  }, [mode, doSubmit])

  const [pendingSubmit, setPendingSubmit] = useState<Record<string, unknown> | null>(null)

  const handleCompareConfirm = useCallback(async () => {
    if (pendingSubmit) {
      await doSubmit(pendingSubmit)
      setPendingSubmit(null)
    }
  }, [doSubmit, pendingSubmit])

  const compareData = useMemo(() => {
    if (!pendingSubmit) return undefined
    const exclude = new Set(['id'])
    const filter = (obj: Record<string, unknown>) =>
      Object.fromEntries(Object.entries(obj).filter(([k]) => !exclude.has(k)))
    return [
      { title: '修改后', data: filter(pendingSubmit) },
      { title: '修改前', data: filter(defaultValues) },
    ]
  }, [pendingSubmit, defaultValues])

  const keyLabelMap = useMemo(() => {
    const map: Record<string, string> = {}
    const walk = (cols: FormTypes.BaseFormItemConfig[]) => {
      cols.forEach(c => {
        if (c.children?.length) walk(c.children)
        else map[c.field] = c.title
      })
    }
    walk(baseColumns)
    return map
  }, [baseColumns])

  const handleBack = useCallback(() => {
    navigateTo('/operation/paramConfig')
  }, [])

  const handleReset = useCallback(() => {
    formRef.current?.resetForm()
    if (mode === 'edit') {
      formRef.current?.updateFormValue(defaultValues)
      setFormData(defaultValues)
    } else {
      setFormData({})
    }
  }, [mode, defaultValues])

  if (!dataReady) return <div style={{ padding: 24 }}>加载中...</div>

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 24, background: '#fff' }}>
      <div style={{ maxWidth: 800 }}>
        <CustomForm
          ref={formRef}
          columns={columns}
          defaultValues={defaultValues}
          onValuesChange={handleValuesChange}
        />
        <div style={{ marginTop: 24 }}>
          <Space className="row-end" style={{ gap: 8 }}>
            <Button type="primary" loading={loading} onClick={handleSubmit}>
              {mode === 'add' ? '新增' : '修改'}
            </Button>
            <Button onClick={handleBack}>返回</Button>
            <Button onClick={handleReset}>重置</Button>
          </Space>
        </div>
      </div>
      {mode === 'edit' && (
        <CompareModal
          ref={compareRef}
          title="请确认修改"
          compareData={compareData}
          keyLabelMap={keyLabelMap}
          onConfirm={handleCompareConfirm}
          onCancel={() => setPendingSubmit(null)}
        />
      )}
    </div>
  )
}
