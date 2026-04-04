// @ts-nocheck
import { useRef, useCallback, useState } from 'react'
import CrudTable from '@/components/template/crudTable'
import type { Form as FormTypes } from '@/types'
import type { ButtonColumn } from '@/components/common/buttonLine'
import type { TableButtonContext } from '@/utils/tableUtils'
import { rule } from '@/utils/formRulesUtil'
import { definePageMeta } from '@/hooks'
import { useTranslation } from '@/hooks/useTranslation'
import { message } from 'antd'
import request from '@/request'
import type { ResultBean } from '@/types/global'
import { navigateTo } from '@/utils/navigator'
import CompareModal from '@/components/common/compareModal'
import type { CompareModalRef } from '@/components/common/compareModal'
import { configRules } from './configRules'
import { nestColumnsWithPath } from './configRules/common'
import { reduceAddFormColumns, reduceEditFormColumns, REMOVE } from '@/utils/tableUtils'
import ButtonLine from '@/components/common/buttonLine'

interface ParamConfig {
  key: string
  beforeDays: number
  afterDays: number
  permissionLevel: number
  keyInfo: string
  type: string
}




const searchColumns: FormTypes.BaseFormItemConfig[] = [
  { title: 'Key', field: 'key', type: 'autoComplete', attrs: {width: '20px', options: Object.keys(configRules).filter(k => k !== 'common').map(k => ({ label: k, value: k })) } },
  { title: 'Value', field: 'value', type: 'input' },
  { title: '类别', field: 'type', type: 'select', attrs: { extra: { type: 'constant', key: 'byparams:type' }} },
  { title: '等级', field: 'permissionLevel', type: 'input', attrs: { type: 'number' } },
]


definePageMeta({ path: 'operation/paramConfig', title: '参数配置', parent: 'operation', isMenu: true , multiOpen: true})

export default function ParamConfigList() {
  const tableRef = useRef<any>(null)
  const compareRef = useRef<CompareModalRef>(null)
  const pendingEditRef = useRef<{
    submitData: Record<string, unknown>
    oldData: Record<string, unknown>
    close: () => void
    search?: () => void | Promise<void>
    requestPath: string
  } | null>(null)
  const [compareState, setCompareState] = useState<{
    submitData: Record<string, unknown>
    oldData: Record<string, unknown>
  } | null>(null)

  const handleCompareConfirm = useCallback(async () => {
    const p = pendingEditRef.current
    if (!p) return
    try {
      const res = (await request.post(`${p.requestPath}/modify`, p.submitData, { returnFullResponse: true } as Record<string, unknown>)) as ResultBean<unknown>
      const isSuccess = res?.code === 0 || res?.code === '0'
      if (isSuccess) {
        message.success('修改成功')
        await p.search?.()
        p.close()
        pendingEditRef.current = null
        setCompareState(null)
      } else {
        message.error(res?.message ?? '请求失败')
      }
    } catch {
      message.error('请求失败')
    }
  }, [])

  const modelConfigs: FormTypes.BaseFormItemConfig[] = [
    { title: 'Key', field: 'key', type: 'autoComplete', isKey: true, rules: [rule.required()], attrs: { options: Object.keys(configRules).filter(k => k !== 'common').map(k => ({ label: k, value: k })) } },
    { title: 'Value', field: 'value', type: 'aceEditor',attrs: { extra: { mode: 'markdown' } } },
    { title: '参数描述', field: 'keyInfo', type: 'input', rules: [rule.required()] },
    { title: '类别', field: 'type', type: 'select', attrs: { extra: { type: 'constant', key: 'byparams:type' } }, rules: [rule.required()] },
    { title: '等级', field: 'permissionLevel', type: 'input', attrs: { type: 'number' }, rules: [rule.required()] },
  ]

  const addTypeToLeaves = (cols: FormTypes.BaseFormItemConfig[]): FormTypes.BaseFormItemConfig[] =>
    cols.map(col => col.children?.length
      ? { ...col, children: addTypeToLeaves(col.children) }
      : { ...col, type: col.type ?? ('input' as FormTypes.FormItemType) }
    )

  const buildDynamicColumns = (formData: Record<string, unknown>, reduce: (cols: FormTypes.BaseFormItemConfig[]) => FormTypes.BaseFormItemConfig[]) => {
    const key = formData.key as string
    const ruleConfig = key ? configRules[key] : undefined
    if (!ruleConfig) return reduce(modelConfigs)
    const result = ruleConfig.columnProcess([], formData)
    const rawCols = Array.isArray(result) ? result : [result]
    const valueCol = modelConfigs.find(c => c.field === 'value')!
    if (rawCols.length === 1 && rawCols[0].field === 'value') {
      return reduce([
        ...modelConfigs.filter(c => c.field !== 'value'),
        { ...valueCol, ...rawCols[0], type: rawCols[0].type ?? ('input' as FormTypes.FormItemType) },
      ])
    }
    const extraCols = addTypeToLeaves(nestColumnsWithPath(rawCols))
    return reduce([
      ...modelConfigs.filter(c => c.field !== 'value'),
      { ...valueCol, title: '参数', children: extraCols },
    ])
  }

  const DIALOG_ADD = (ctx: TableButtonContext): ButtonColumn => {
    const { search, requestPath } = ctx
    return {
      title: useTranslation('common.add') || '新增(弹窗)',
      attrs: { type: 'primary' },
      permission: '/add',
      columns: (({ formData }: { formData: Record<string, unknown> }) => buildDynamicColumns(formData, reduceAddFormColumns)) as unknown as FormTypes.BaseFormItemConfig[],
      onClick: async (args: Record<string, unknown>) => {
        const { data, close } = args as { data: Record<string, unknown>; close: () => void }
        const key = data.key as string
        const ruleConfig = key ? configRules[key] : undefined
        let submitData = { ...data }
        if (ruleConfig?.outputDataProcess) submitData = ruleConfig.outputDataProcess(submitData)
        try {
          const res = (await request.post(`${requestPath}/add`, submitData, { returnFullResponse: true } as Record<string, unknown>)) as ResultBean<unknown>
          const isSuccess = res?.code === 0 || res?.code === '0'
          if (isSuccess) {
            message.success(useTranslation('table.addSuccess') || '新增成功')
            await search?.()
            close()
          } else {
            message.error(res?.message ?? '请求失败')
          }
        } catch {
          message.error('请求失败')
        }
      }
    }
  }

  function CUSTOM_EDIT(ctx: TableButtonContext, record: ParamConfig): ButtonColumn {
    const { search, requestPath } = ctx
    return {
      title: useTranslation('common.edit') || '编辑',
      attrs: { type: 'primary' },
      permission: '/modify',
      columns: (({ formData }: { formData: Record<string, unknown> }) => buildDynamicColumns(formData, reduceEditFormColumns)) as unknown as FormTypes.BaseFormItemConfig[],
      onClick: async (args: Record<string, unknown>) => {
        const { data, close } = args as { data: Record<string, unknown>; close: () => void }
        const key = data.key as string
        const ruleConfig = key ? configRules[key] : undefined
        let submitData = { ...data }
        if (ruleConfig?.outputDataProcess) submitData = ruleConfig.outputDataProcess(submitData)
        const oldRaw = record as unknown as Record<string, unknown>
        if (oldRaw.id !== undefined) submitData.id = oldRaw.id
        pendingEditRef.current = { submitData, oldData: oldRaw, close, search, requestPath: requestPath ?? '' }
        const exclude = new Set(['id'])
        const filter = (obj: Record<string, unknown>) =>
          Object.fromEntries(Object.entries(obj).filter(([k]) => !exclude.has(k)))
        setCompareState({ submitData: filter(submitData), oldData: filter(oldRaw) })
        setTimeout(() => compareRef.current?.open())
        return false
      },
      initModel: () => {
        const raw = record as unknown as Record<string, unknown>
        const key = raw.key as string
        const ruleConfig = key ? configRules[key] : undefined
        return ruleConfig?.modelProcess ? ruleConfig.modelProcess(raw) : raw
      },
      disabled: () => false
    }
  }

  const tableColumns = (ctx: TableButtonContext): Table.Column<ParamConfig>[] => [
    { title: 'Key', field: 'key', sortable: true, copyable: true },
    { title: 'Value', field: 'value', copyable: true, showTooltip: true },
    { title: '参数描述', field: 'keyInfo' , copyable: true, showTooltip: true},
    { title: '类别', field: 'type', sortable: true, dataType: 'dict', extra: { type: 'constant', key: 'byparams:type' } },
    { title: '等级', field: 'permissionLevel', sortable: true },
    {
      title: '操作',
      field: 'action',
      attrs: { fixed: 'right', width: 300 },
      render: (_text: unknown, record: ParamConfig) => {
        let edit = CUSTOM_EDIT(ctx, record)
        edit.attrs.variant="text"
        const list = [
          { title: '变更详情', attrs: { type: 'primary' , variant:"text" }, onClick: () => navigateTo(`/operation/paramConfig/detail?isIframeTabPage=true&configKey=${encodeURIComponent(record.key)}`) },
          edit
        ]
        return <ButtonLine columns={list} />
      }
    }
  ]

  return (
    <div style={{ height: '100%' }}>
      <CrudTable<ParamConfig>
        ref={tableRef}
        searchColumns={searchColumns}
        tableColumns={tableColumns}
        modelConfigs={modelConfigs}
        buttonColumns={[DIALOG_ADD, REMOVE]}
        requestPath="/byParams"
      />
      <CompareModal
        ref={compareRef}
        title="请确认修改"
        compareData={compareState ? [
          { title: '修改后', data: compareState.submitData },
          { title: '修改前', data: compareState.oldData },
        ] : undefined}
        onConfirm={handleCompareConfirm}
        onCancel={() => { pendingEditRef.current = null; setCompareState(null) }}
        modalProps={{ zIndex: 1100 }}
      />
    </div>
  )
}
