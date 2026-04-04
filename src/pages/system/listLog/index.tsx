import CrudTable from '@/components/template/crudTable'
import type { Form as FormTypes } from '@/types'
import { definePageMeta } from '@/hooks'
import { useTabQuery } from '@/hooks/useTabContext'

const searchColumns: FormTypes.BaseFormItemConfig[] = [
  { title: '会话ID', field: 'chatId', type: 'input' },
]

const tableColumns: Table.Column[] = [
  { title: '会话ID', field: 'chatId', sortable: true, copyable: true },
  { title: '日志内容', field: 'content' },
  { title: '创建时间', field: 'createDate', dataType: 'dateTime', sortable: true },
]

definePageMeta({ path: 'system/listLog', title: '日志列表', parent: 'system', isMenu: true })

export default function ListLog() {
  const query = useTabQuery()
  return (
    <div style={{ height: '100%' }}>
      <CrudTable
        searchColumns={searchColumns}
        tableColumns={tableColumns}
        requestPath="/chatSessionLog"
        injectValues={query}
      />
    </div>
  )
}
