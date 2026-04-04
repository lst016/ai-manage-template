import CrudTable from '@/components/template/crudTable'
import type { Form as FormTypes } from '@/types'
import { rule } from '@/utils/formRulesUtil'
import { definePageMeta } from '@/hooks'
import NavLink from '@/components/common/NavLink'
import type { ButtonColumn } from '@/components/common/buttonLine'

interface DataType {
  key: string
  name: string
  age: number
  address: string
}

const searchColumns: FormTypes.BaseFormItemConfig[] = [
  { title: '姓名', field: 'name', type: 'input' ,
    rules: [
      rule.required(),
    ]
  },
  { title: '是否启用', field: 'isEnabled', type: 'select', attrs: { extra: { type: 'constant', key: 'common:boolean' }, showSearch: true } },
  { title: 'VIP等级', field: 'vipLevel', type: 'select', attrs: { extra: { type: 'remote', key: '/remoteTest' }, showSearch: true } },
  { title: '地址33', field: 'address', type: 'dateRange' },
  { title: '地址2', field: 'address1', type: 'dateTime' },
  { title: '地址111', field: 'address2', type: 'input' },
  { title: '数字', field: 'number', type: 'input', attrs: { type: 'number' } },
  { title: '范围', field: 'range', type: 'numberRange' },
]

const tableColumns: Table.Column<DataType>[] = [
  { title: '渠道ID', field: 'agentId', key: 'name' , sortable: true},
  { title: '会话ID', field: 'chatId', key: 'age' , sortable: true , copyable: true,
    render: (_v, record) => (
      <>
      <NavLink path="/system/list/detail" query={{ chatId: (record as any).chatId }}>{(record as any).chatId}</NavLink>
      <br />
      <NavLink path="/system/listLog" query={{ chatId: (record as any).chatId }}>{(record as any).chatId}</NavLink>
      </>
    )
  },
  { title: '创建时间', field: 'createDate', dataType: 'dateTime' , sortable: true},
  { title: 'roomId', field: 'roomId', },
  { title: 'vipLevel', field: 'vipLevel' },
  { title: '金币', field: 'money', dataType: 'chinese' },
]

const modelConfigs: FormTypes.BaseFormItemConfig[] = [
  { title: 'roomId', field: 'roomId', type: 'input' ,
    rules: [
      rule.required(),
    ]
  },
  { title: 'vipLevel', field: 'vipLevel', type: 'select', attrs: { extra: { type: 'remote', key: '/remoteTest' }}},
  { title: 'ace', field: 'ace', type: 'aceEditor' },
  { title: 'upload', field: 'upload', type: 'upload', attrs: { limit: 3 }, defaultValue: [] },
  { title: 'uploadBtn', field: 'uploadBtn', type: 'uploadBtn', attrs: { limit: 3 } },
  { title: 'richTextEditor', field: 'richTextEditor', type: 'richTextEditor' },
]

const temp : ButtonColumn = {
    title: 'ace编辑器示例',
    attrs: { danger: true },
    useDrawer: true,
    permission: '/',
    columns: [
      { title: 'ace', field: 'ace', type: 'aceEditor', attrs: { height: '300px'} },
    ],
    onClick: async (args: Record<string, unknown>) => {
      console.log(args);
    },
    disabled: false
}

definePageMeta({ path: 'system/list', title: '列表', parent: 'system' ,isMenu: true})

export default function List() {
  return (
    <div style={{ 'height': '100%' }}>
      <CrudTable<DataType>
        searchColumns={searchColumns}
        tableColumns={tableColumns}
        modelConfigs={modelConfigs}
        extraButtonColumns={[temp]}
        requestPath="/chatSessionInfo"
      />
    </div>
  )
}
