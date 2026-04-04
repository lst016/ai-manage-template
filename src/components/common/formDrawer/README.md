# FormDrawer

抽屉表单，内置 CustomForm，打开时重置、确认时校验后回调。API 与 FormDialog 一致，容器为 Drawer。

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| open | boolean | - | 是否打开 |
| onOpenChange | (open: boolean) => void | - | 显隐变化回调 |
| columns | BaseFormItemConfig[] \| (context) => BaseFormItemConfig[] | - | 表单项配置 |
| title | string | '' | 标题 |
| defaultValues | Record<string, unknown> | {} | 表单初始值 |
| confirmCallback | ({ data, close }) => void \| Promise<void> | - | 确认回调 |
| buttonCallback | () => void | - | 确认后额外回调 |
| width | number \| string | 480 | 抽屉宽度 |
| placement | 'top' \| 'right' \| 'bottom' \| 'left' | 'right' | 抽屉方向 |
| attrs | Record<string, unknown> | - | 透传给 antd Drawer |

## Ref (FormDrawerRef)

与 CustomFormRef 一致。

## 用法

```tsx
import FormDrawer from '@/components/common/formDrawer'

const [open, setOpen] = useState(false)
<FormDrawer
  open={open}
  onOpenChange={setOpen}
  title="编辑"
  columns={columns}
  confirmCallback={async ({ data, close }) => {
    await api.save(data)
    close()
  }}
/>
```
