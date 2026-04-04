# FormDrawerButton

点击按钮打开表单抽屉（FormDrawer），适合增改、筛选等侧边表单。

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| columns | BaseFormItemConfig[] \| (context) => [] | - | 表单配置 |
| title | string | '' | 按钮文案与抽屉标题 |
| attrs | Record | {} | 透传 antd Button |
| buttonArguments | Record | {} | 传给 columns 函数等 |
| disabled | boolean \| (args) => boolean | false | 是否禁用 |
| drawerClass | string | '' | Drawer 的 className |
| confirmCallback | ({ data, close }) => void \| Promise<void> | - | 确认回调 |
| defaultValues | object \| () => object \| Promise<object> | {} | 表单初始值 |
| buttonCallback | () => void | - | 确认后额外回调 |
| placement | 'top' \| 'right' \| 'bottom' \| 'left' | 'right' | 抽屉方向 |

## Ref

与 FormDrawerRef 一致。

## 用法

```tsx
import FormDrawerButton from '@/components/common/formDrawerButton'

<FormDrawerButton
  title="编辑"
  columns={editColumns}
  attrs={{ type: 'text', size: 'small' }}
  buttonArguments={{ row }}
  defaultValues={() => api.getDetail(row.id)}
  confirmCallback={async ({ data, close }) => {
    await api.update(row.id, data)
    close()
  }}
  placement="right"
/>
```
