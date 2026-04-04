import { message, Modal } from 'antd'
import { cloneDeep } from '@/utils/commonUtil'
import request from '@/request'
import { useTranslation } from '@/hooks/useTranslation'
import type { Form as FormTypes } from '@/types'
import type { ButtonColumn } from '@/components/common/buttonLine'

export function reduceEditFormColumns(columns: FormTypes.BaseFormItemConfig[]): FormTypes.BaseFormItemConfig[] {
  return cloneDeep(columns).map((item) => {
    const row = item as FormTypes.BaseFormItemConfig & { isKey?: boolean; attrs?: Record<string, unknown> }
    if (row.isKey) {
      row.attrs = { ...row.attrs, disabled: true }
    }
    return row
  })
}

export function getRemoveData(
  columns: FormTypes.BaseFormItemConfig[],
  selectedItems: Record<string, unknown>[]
): { removeKeys: string[]; data: Record<string, unknown>[] } {
  let removeKeys: string[] = []
  columns.forEach((item) => {
    if (item.isKey && item.field) removeKeys.push(item.field)
  })
  if (removeKeys.length === 0) return { removeKeys: [], data: [] }
  const data = selectedItems.map((item) => {
    const obj: Record<string, unknown> = {}
    removeKeys.forEach((key) => {
      obj[key] = item[key]
    })
    return obj
  })
  return { removeKeys, data }
}

export function reduceAddFormColumns(columns: FormTypes.BaseFormItemConfig[]): FormTypes.BaseFormItemConfig[] {
  return cloneDeep(columns).map((item) => {
    const row = item as FormTypes.BaseFormItemConfig & { isKey?: boolean; isAutoIncrement?: boolean; hide?: boolean }
    if (row.isKey && row.isAutoIncrement) row.hide = true
    return row
  })
}

export interface TableButtonContext {
  selectedItems?: unknown[]
  search?: () => void | Promise<void>
  searchForm?: Record<string, unknown>
  modelConfigs?: FormTypes.BaseFormItemConfig[]
  requestPath?: string
  pageTitle?: string
  buttonCallback?: () => void
}

function joinPath(base: string | undefined, sub: string): string {
  if (!base) return sub
  const b = base.replace(/\/$/, '')
  return b ? `${b}${sub.startsWith('/') ? sub : '/' + sub}` : sub
}

export function ADD(ctx: TableButtonContext): ButtonColumn {
  const { modelConfigs = [], search, requestPath } = ctx
  const path = joinPath(requestPath, '/add')
  return {
    title: useTranslation('common.add') || '新增',
    attrs: { type: 'primary' },
    permission: '/add',
    columns: reduceAddFormColumns(modelConfigs),
    onClick: async (args: Record<string, unknown>) => {
      const { data, close } = args as { data: Record<string, unknown>; close: () => void }
      await request.post(path, data)
      message.success(useTranslation('table.addSuccess') || '新增成功')
      await search?.()
      close()
    }
  }
}

export function EDIT(ctx: TableButtonContext): ButtonColumn {
  const { modelConfigs = [], search, requestPath } = ctx
  const path = joinPath(requestPath, '/modify')

  return {
    title: useTranslation('common.edit') || '编辑',
    attrs: { type: 'primary' },
    permission: '/modify',
    columns: reduceEditFormColumns(modelConfigs),
    onClick: async (args: Record<string, unknown>) => {
      const { data, close } = args as { data: Record<string, unknown>; close: () => void }
      await request.post(path, data)
      message.success(useTranslation('table.modifySuccess') || '修改成功')
      await search?.()
      close()
    },
    initModel: () => (ctx.selectedItems as Record<string, unknown>[])?.[0] ?? {},
    disabled: () => (ctx.selectedItems?.length ?? 0) !== 1
  }
}

export function LineEdit<T>(ctx: TableButtonContext, record: T): ButtonColumn {
  const { modelConfigs = [], search, requestPath } = ctx
  const path = joinPath(requestPath, '/modify')
  return {
    title: useTranslation('common.edit') || '编辑',
    attrs: { type: 'primary' },
    permission: '/modify',
    columns: reduceEditFormColumns(modelConfigs),
    onClick: async (args: Record<string, unknown>) => {
      const { data, close } = args as { data: Record<string, unknown>; close: () => void }
      await request.post(path, data)
      message.success(useTranslation('table.modifySuccess') || '修改成功')
      await search?.()
      close()
    },
    initModel: () => (record as Record<string, unknown>) ?? {},
    disabled: () => false
  }
}

export function REMOVE(ctx: TableButtonContext): ButtonColumn {
  const { search, modelConfigs = [], pageTitle, requestPath } = ctx
  const path = joinPath(requestPath, '/remove')
  return {
    title: useTranslation('common.delete') || '删除',
    attrs: { danger: true },
    permission: '/remove',
    onClick: async () => {
      const selectedItems = (ctx.selectedItems as Record<string, unknown>[]) ?? []
      const { removeKeys, data } = getRemoveData(modelConfigs, selectedItems)
      if (removeKeys.length === 0) return
      return new Promise<void>((resolve, reject) => {
        Modal.confirm({
          title: useTranslation('table.remove') || '删除',
          content: useTranslation('table.removeConfirm', { num: selectedItems.length, title: pageTitle ?? '' }) || `确定删除 ${selectedItems.length} 条？`,
          okText: useTranslation('common.confirm'),
          cancelText: useTranslation('common.cancel'),
          onOk: async () => {
            try {
              await request.post(path, data)
              message.success(useTranslation('table.removeSuccess') || '删除成功')
              await search?.()
              resolve()
            } catch (e) {
              reject(e)
            }
          },
          onCancel: () => reject()
        })
      })
    },
    disabled: () => (ctx.selectedItems?.length ?? 0) === 0
  }
}

export type ButtonColumnFactory = ButtonColumn | ((ctx: TableButtonContext) => ButtonColumn) 

export const DEFAULT_BUTTON_FACTORIES: ButtonColumnFactory[] = [ADD, EDIT, REMOVE]
