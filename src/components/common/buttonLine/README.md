# ButtonLine

按配置渲染按钮行，支持普通按钮、弹窗表单（FormDialog）、抽屉表单（FormDrawer）。按权限过滤展示。

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| columns | ButtonColumn[] \| (args) => ButtonColumn[] | - | 按钮配置，可为函数（入参 buttonArguments） |
| buttonArguments | Record<string, unknown> | {} | 传给按钮/表单的上下文，如 selectedIds、selectedRows |
| buttonCallback | (item: ButtonColumn) => void | - | 按钮或表单确认执行后的回调 |

## ButtonColumn

| 字段 | 类型 | 说明 |
|------|------|------|
| title | string | 按钮文案，会走 translate |
| onClick | (args) => void \| Promise<void> | 点击回调；表单时为 ({ data, close }) => ... |
| permission | string | 权限路径，无权限不展示 |
| attrs | Record | 透传 antd Button |
| disabled | boolean \| (args) => boolean | 是否禁用 |
| columns | BaseFormItemConfig[] | 有则渲染为表单按钮（Dialog/Drawer） |
| initModel | (args) => object \| Promise<object> | 表单初始值 |
| useDrawer | boolean | true 时用 Drawer |
| direction | 'top' \| 'right' \| 'bottom' \| 'left' | 有则用 Drawer 并指定方向 |

表单类型：有 `useDrawer` 或 `direction` 用 FormDrawer，否则用 FormDialog。

## 用法

```tsx
import ButtonLine from '@/components/common/buttonLine'

const [selectedIds, setSelectedIds] = useState<string[]>([])

const buttonColumns = [
  {
    title: '刷新',
    permission: 'refresh',
    attrs: { type: 'default' },
    onClick: async () => { await refresh() }
  },
  {
    title: '新增',
    permission: 'create',
    attrs: { type: 'primary' },
    columns: [
      { title: '名称', field: 'name', type: 'input' }
    ],
    onClick: async ({ data, close }) => {
      await api.create(data)
      close()
    }
  },
  {
    title: '批量删除',
    disabled: (args) => !args.selectedIds?.length,
    onClick: async (args) => { await api.batchDelete(args.selectedIds) }
  }
]

<ButtonLine
  columns={buttonColumns}
  buttonArguments={{ selectedIds }}
  buttonCallback={() => refresh()}
/>
```
