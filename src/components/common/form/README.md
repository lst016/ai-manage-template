# CustomForm

基于配置渲染的表单组件，按 `columns` 配置和 Base 组件自动生成表单项。

## 基本用法

```tsx
import CustomForm from '@/components/common/form'
import type { Form as FormTypes } from '@/types'
import type { CustomFormRef } from '@/components/common/form'

const columns: FormTypes.BaseFormItemConfig[] = [
  { title: '姓名', field: 'name', type: 'input' },
  { title: '年龄', field: 'age', type: 'input', attrs: { type: 'number' } },
  { title: '地址', field: 'address', type: 'input' }
]

function Demo() {
  const ref = useRef<CustomFormRef>(null)
  return (
    <CustomForm ref={ref} columns={columns} defaultValues={{ name: '张三' }} />
  )
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| columns | BaseFormItemConfig[] | 必填 | 表单项配置 |
| defaultValues | Record<string, unknown> | {} | 初始值 |
| inline | boolean | false | 是否行内布局 |
| noLabel | boolean | false | 不显示 label，title 作为 placeholder |
| labelAlign | 'left' \| 'right' | 'right' | 标签文字对齐 |
| labelWidth | number \| string | 'auto' | 标签宽度（autoLabelWidth 关闭时生效） |
| autoLabelWidth | boolean | false | 开启后按最长 label 自动计算标签宽度 |
| colSpan | object | - | 覆盖栅格配置 |
| children | ReactNode | - | 表单项下方内容 |

其余透传至 antd Form。

## Ref

| 方法/属性 | 类型 | 说明 |
|-----------|------|------|
| formData | Record<string, unknown> | 当前表单值（getter，每次访问取最新） |
| validateForm | () => Promise<boolean> | 校验，通过返回 true |
| resetForm | () => void | 重置为默认值 |
| updateFormValue | (keyValue: Record<string, unknown>) => void | 批量更新字段 |

## columns 配置 (BaseFormItemConfig)

| 属性 | 类型 | 说明 |
|------|------|------|
| title | string | 标签文案 |
| field | string | 字段名 |
| type | FormItemType | 控件类型，见下表 |
| required | boolean | 是否必填 |
| defaultValue | unknown | 该项默认值 |
| attrs | Record | 透传给 Base 组件的 attrs |
| rules | Rule[] | 校验规则 |
| hide / visible | boolean | 是否隐藏 |
| tip | string | label 旁提示文案 |
| bottomTip | string | 表单项下方提示 |
| dependencies | string[] | 依赖字段，未填齐时点击会提示 |
| noFormItem | boolean | 不包 Form.Item，仅渲染控件 |
| colSpan | Record<string, number> | 栅格，inline 时为 xs/sm/md/lg/xl/xxl |
| render | ReactNode \| (props) => ReactNode | type 为 custom 时的自定义内容 |
| children | BaseFormItemConfig[] | 嵌套分组，用 FormNestedGroup 渲染 |

### type 可选值

input | select | switch | radio | upload | uploadBtn | dateRange | dateTime | timeRange | timePicker | colorPicker | inputTag | custom

## 示例

**行内 + 无 label（搜索栏）**

```tsx
<CustomForm columns={columns} inline noLabel />
```

**自动 label 宽度**

```tsx
<CustomForm columns={columns} autoLabelWidth />
```

**依赖字段**

```tsx
const columns = [
  { title: '省份', field: 'province', type: 'select', options: [...] },
  { title: '城市', field: 'city', type: 'select', dependencies: ['province'] }
]
```

**自定义栅格**

```tsx
{ title: '备注', field: 'remark', type: 'input', colSpan: { xs: 24, sm: 24, md: 24 } }
```

**嵌套分组**

```tsx
const columns = [
  { field: 'group1', title: '分组一', children: [
    { title: '姓名', field: 'name', type: 'input' },
    { title: '年龄', field: 'age', type: 'input' }
  ]}
]
```
