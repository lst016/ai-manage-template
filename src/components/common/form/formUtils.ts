import type { Rule } from 'antd/es/form'
import type { Form as FormTypes } from '@/types'
import * as Base from '@/components/base'

export function getBaseComp(type: string) {
  const key = 'Base' + type.charAt(0).toUpperCase() + type.slice(1)
  return (Base as Record<string, unknown>)[key]
}

export const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 12, xl: 8, xxl: 6 }

export function flattenColumns(cols: FormTypes.BaseFormItemConfig[]): FormTypes.BaseFormItemConfig[] {
  const out: FormTypes.BaseFormItemConfig[] = []
  cols.forEach((c) => {
    if (c.children?.length) {
      out.push(...flattenColumns(c.children))
    } else {
      out.push(c)
    }
  })
  return out
}

export function computeLabelWidth(
  columns: FormTypes.BaseFormItemConfig[],
  options: { noLabel?: boolean; excludeNoFormItem?: boolean } = {}
): number | undefined {
  const { noLabel = false, excludeNoFormItem = true } = options
  if (noLabel) return undefined
  const flat = flattenColumns(columns).filter((c) => !excludeNoFormItem || !c.noFormItem)
  if (!flat.length) return undefined
  const max = Math.max(
    ...flat.map((item) => (String(item.title ?? '').length * 14) + (item.tip ? 24 : 0))
  )
  return max > 0 ? max : undefined
}

export function getWatchedFields(flatColumns: FormTypes.BaseFormItemConfig[]): string[] {
  return [
    ...new Set([
      ...flatColumns.flatMap((c) => c.dependencies ?? []),
      ...flatColumns.filter((c) => c.noFormItem).map((c) => c.field)
    ])
  ]
}

export function getFieldLabel(
  flatColumns: FormTypes.BaseFormItemConfig[],
  field: string
): string {
  const col = flatColumns.find((c) => c.field === field)
  return (col?.title as string) ?? (col?.label as string) ?? field
}

export function normalizeItemRules(
  formItem: FormTypes.BaseFormItemConfig,
  type: string
): Rule[] {
  const Comp = getBaseComp(type) as { baseRules?: Rule[] } | undefined
  const baseRules = Comp?.baseRules ?? []
  const rules = [...baseRules, ...(formItem.rules ?? [])]
  return rules.map((rule) => {
    if ((rule as Rule & { validator?: unknown }).validator) return rule
    if ((rule as Rule & { required?: boolean }).required && type === 'dateRange') {
      return {
        ...rule,
        validator: (_: unknown, value: { begin?: string; end?: string }) => {
          if (!value?.begin || !value?.end) return Promise.reject(new Error(`请填写${formItem.title}`))
          return Promise.resolve()
        }
      }
    }
    const r = rule as Record<string, unknown>
    if (typeof rule === 'object' && rule !== null && r.required && !('message' in r)) {
      return { ...rule, message: `请填写${formItem.title}` }
    }
    return rule
  })
}
