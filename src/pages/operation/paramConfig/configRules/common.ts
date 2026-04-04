
import type { Form } from '@/types'

export function flattenToPath(data: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(data)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(result, flattenToPath(v as Record<string, unknown>, path))
    } else {
      result[path] = v
    }
  }
  return result
}

export function unflattenFromPath(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(data)) {
    const parts = k.split('.')
    let cur = result as Record<string, unknown>
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {}
      cur = cur[parts[i]] as Record<string, unknown>
    }
    cur[parts[parts.length - 1]] = v
  }
  return result
}

export function flattenColumnsWithPath(cols: Form.BaseFormItemConfig[], prefix = ''): Form.BaseFormItemConfig[] {
  return cols.flatMap(col => {
    const path = prefix ? `${prefix}.${col.field}` : col.field
    if (col.children?.length) {
      return flattenColumnsWithPath(col.children, path)
    }
    return [{ ...col, field: path }]
  })
}

export function nestColumnsWithPath(cols: Form.BaseFormItemConfig[], prefix = ''): Form.BaseFormItemConfig[] {
  return cols.map(col => {
    const path = prefix ? `${prefix}.${col.field}` : col.field
    if (col.children?.length) {
      return { ...col, field: path, children: nestColumnsWithPath(col.children, path) }
    }
    return { ...col, field: path }
  })
}

export const columns: Form.BaseFormItemConfig[] = [
  { title: 'Key', field: 'key', sortable: true, copyable: true },
  { title: 'Value', field: 'value', copyable: true, showTooltip: true },
  { title: '参数描述', field: 'keyInfo' , copyable: true, showTooltip: true},
  { title: '类别', field: 'type', sortable: true, dataType: 'dict', extra: { type: 'constant', key: 'byparams:type' } },
  { title: '等级', field: 'permissionLevel', sortable: true },
]

export interface DetailConfigProcess {
    inputDataProcess: (data: Record<string, unknown>) => Record<string, unknown>
    outputDataProcess: (data: Record<string, unknown>) => Record<string, unknown>
    columnProcess: (columns: Form.BaseFormItemConfig[], data?: Record<string, unknown>) => Form.BaseFormItemConfig | Form.BaseFormItemConfig[],
    modelProcess?: (data: Record<string, unknown>) => Record<string, unknown>
    codeMode?: 'json' | 'text'
}

const defaultConfig: DetailConfigProcess = {
    inputDataProcess: (data) => ({ versionData: data }),
    outputDataProcess: (data) => data,
    columnProcess: () => ({ title: '参数', field: 'versionData' }),
    codeMode: 'text',
}

export default defaultConfig