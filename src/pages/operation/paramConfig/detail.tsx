// @ts-nocheck
import { useCallback, useMemo } from 'react'
import { definePageMeta } from '@/hooks'
import { useTabQuery } from '@/hooks/useTabContext'
import ChangeDetail from '@/components/template/changeDetail'
import { configRules } from './configRules'
import { columns as defaultColumns } from './configRules/common'

definePageMeta({ path: 'operation/paramConfig/detail', title: '变更详情', parent: 'operation/paramConfig', multiOpen: true, hidden: true })

export default function ParamConfigDetail() {
  const query = useTabQuery()
  const key = query.configKey
  const rule = useMemo(() => configRules[key] ?? configRules.common, [key])

  const codeField = useMemo(() => {
    const result = rule.columnProcess(defaultColumns)
    return Array.isArray(result) ? undefined : result.field
  }, [rule])

  const processData = useCallback((raw: Record<string, unknown> | string): Record<string, unknown> => {
    return raw
  }, [])

  return (
    <div style={{ height: '100%' }}>
      <ChangeDetail
        requestPath={`/byParams/`}
        params={{ key }}
        columns={defaultColumns}
        processData={processData}
        codeMode="text"
        codeField={codeField}
      />
    </div>
  )
}
