# FormDialog

弹窗表单，内置 CustomForm，打开时重置、确认时校验后回调。

## Props

| 属性 | 类型 | 说明 |
|------|------|------|
| open | boolean | 是否打开 |
| onOpenChange | (open: boolean) => void | 显隐变化回调 |
| columns | BaseFormItemConfig[] \| (context) => BaseFormItemConfig[] | 表单项配置，可为函数（入参 `{ formData }`） |
| title | string | 标题，会走 translate |
| defaultValues | Record<string, unknown> | 表单初始值 |
| confirmCallback | ({ data, close }) => void \| Promise<void> | 确认回调，可 async，close() 关闭弹窗 |
| buttonCallback | () => void | 确认且 confirmCallback 执行完后调用 |
| attrs | Record<string, unknown> | 透传给 antd Modal |

## Ref (FormDialogRef)

与 CustomFormRef 一致：`formData`、`validateForm`、`resetForm`、`updateFormValue`。

## 用法

```tsx
import FormDialog from '@/components/common/formDialog'
import type { FormDialogRef } from '@/components/common/formDialog'
import type { Form as FormTypes } from '@/types'

const columns: FormTypes.BaseFormItemConfig[] = [
  { title: '名称', field: 'name', type: 'input' }
]

function Demo() {
  const [open, setOpen] = useState(false)
  const ref = useRef<FormDialogRef>(null)
  return (
    <>
      <Button onClick={() => setOpen(true)}>打开</Button>
      <FormDialog
        ref={ref}
        open={open}
        onOpenChange={setOpen}
        title="编辑"
        columns={columns}
        defaultValues={{ name: '' }}
        confirmCallback={async ({ data, close }) => {
          await api.save(data)
          close()
        }}
      />
    </>
  )
}
```

**动态 columns（根据表单值）**

```tsx
<FormDialog
  columns={({ formData }) => [
    { title: '名称', field: 'name', type: 'input' },
    ...(formData.type === '1' ? [{ title: '扩展', field: 'ext', type: 'input' }] : [])
  ]}
  ...
/>
```
