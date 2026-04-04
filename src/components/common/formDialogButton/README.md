# FormDialogButton

点击按钮打开表单弹窗（FormDialog），适合增改等弹窗操作。

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| columns | BaseFormItemConfig[] \| (context) => [] | - | 表单配置，函数时入参含 formData、buttonArguments |
| title | string | '' | 按钮文案与弹窗标题 |
| attrs | Record | {} | 透传 antd Button |
| buttonArguments | Record | {} | 传给 columns 函数等 |
| disabled | boolean \| (args) => boolean | false | 是否禁用 |
| dialogClass | string | '' | Modal 的 className |
| confirmCallback | ({ data, close }) => void \| Promise<void> | - | 确认回调，可调 close() 关闭 |
| defaultValues | object \| () => object \| Promise<object> | {} | 表单初始值，支持异步 |
| buttonCallback | () => void | - | 确认执行完后的额外回调 |

## Ref

与 FormDialogRef 一致，可调 formData、validateForm、resetForm、updateFormValue。

## 用法

```tsx
import FormDialogButton from '@/components/common/formDialogButton'

<FormDialogButton
  title="新增"
  columns={[{ title: '名称', field: 'name', type: 'input' }]}
  attrs={{ type: 'primary' }}
  confirmCallback={async ({ data, close }) => {
    await api.create(data)
    close()
  }}
/>
```
