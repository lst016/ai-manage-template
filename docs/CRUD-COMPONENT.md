# CRUD 组件文档

> 基于 `ai-manage-template` 源码分析，涵盖 `CrudTable`、`SearchForm`、`CustomForm`、`BaseTable`、`ButtonLine` 及相关类型定义。

---

## 1. 组件层级总览

```
CrudTable (主入口)
├── SearchForm（搜索表单）
│   └── CustomForm（通用表单）
│       └── [Input | Select | Switch | DateRange ...] 各类型输入组件
├── ButtonLine（操作按钮区）
│   └── FormDialogButton / FormDrawerButton（表单弹窗/抽屉）
└── BaseTable（数据表格）
    └── antd Table
```

**数据流：**
- 用户在 `SearchForm` 填入搜索条件 → 点击查询 → `BaseTable` 发起 API 请求 → 渲染分页数据
- 表格行选择变化 → `ButtonLine` 中的按钮 `disabled` 状态更新（如编辑/删除需选中行）
- 列显隐由 `TableSettingIcon` 控制，写入 `useTableColumnStore` 持久化

---

## 2. CrudTable 完整 Props

```typescript
interface CrudTableProps<T = object> {
  // ===== 核心配置 =====
  /** 搜索表单字段配置，支持静态数组或函数（函数可根据 searchFormData 动态返回） */
  searchColumns?: FormTypes.BaseFormItemConfig[]
              | ((data: { searchFormData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])

  /** 表格列配置，支持三种形态 */
  tableColumns: Table.Column<T>[]
              | ((searchForm: object) => Table.Column<T>[])
              | ((ctx: TableButtonContext) => Table.Column<T>[])

  /** 左侧操作按钮，默认 [ADD, EDIT, REMOVE] */
  buttonColumns?: ButtonColumnFactory[]

  /** 右侧额外操作按钮 */
  extraButtonColumns?: ButtonColumnFactory[]

  /** 新增/编辑表单的字段配置（用于 buttonColumns 中的表单弹窗） */
  modelConfigs?: FormTypes.BaseFormItemConfig[]

  // ===== 查询控制 =====
  /** 组件挂载后是否自动发起首次查询，默认 false */
  initQuery?: boolean

  /** API 请求路径，用于列显隐持久化的 store key */
  requestPath?: string

  /** 搜索数据预处理，可在此添加固定查询参数 */
  processSearchData?: (param: object) => object

  // ===== 行选择 =====
  /** 是否显示 antd 行选择 checkbox，默认 false */
  selectable?: boolean

  /** 行唯一标识字段，默认使用 dataIndex */
  rowKey?: string | ((row: T) => string)

  // ===== 布局与展示 =====
  /** 页面标题，用于删除确认弹窗提示 */
  title?: string

  /** 表格区额外高度（px），用于计算表格 body 高度 */
  extraHeight?: number

  /** 透传给 antd Table 的 attrs（如 scroll、onRow 等） */
  tableAttrs?: object

  /** 是否在搜索表单内显示列设置图标，默认 true */
  showSettingIcon?: boolean

  // ===== 高级 =====
  /** 搜索表单初始值（会被 injectValues 覆盖） */
  injectValues?: Record<string, unknown>

  /** 右侧额外按钮区（渲染在 SearchForm 操作按钮右侧） */
  extraButtons?: React.ReactNode

  /** 重置回调 */
  reset?: () => void
}
```

### CrudTableRef（暴露给父组件）

```typescript
interface CrudTableRef<T = object> {
  search: () => Promise<void>           // 手动触发查询
  clearSelectedItems: () => void        // 清空选择
  selectedItems: T[]                    // 当前选中行
  searchFormRef: React.RefObject<SearchFormRef | null>  // 搜索表单 ref
  paginationData: Table.Pagination     // 分页信息
  datasource: T[]                       // 当前表格数据
}
```

---

## 3. searchColumns 格式

`FormTypes.BaseFormItemConfig[]`，每个元素定义一个搜索字段：

```typescript
interface BaseFormItemConfig {
  title: string           // 字段标签
  field: string           // 字段名（对应 API 参数 key）
  type?: FormItemType     // 字段类型，见下表
  required?: boolean      // 是否必填
  defaultValue?: unknown  // 默认值
  hide?: boolean          // 是否隐藏
  rules?: Rule[]          // antd 表单校验规则
  labelWidth?: string | number
  tip?: string            // 标签旁问号提示
  bottomTip?: string | { content: string; type: 'html' | 'text' }
  dependencies?: string[] // 依赖字段（需先填依赖项才可编辑）
  dynamic?: boolean | { max?: number; min?: number; addText?: string } // 动态数组
  attrs?: InputAttrs | SelectAttrs | Record<string, unknown>  // 传给实际组件的属性
  render?: ReactNode       // 自定义渲染
  children?: BaseFormItemConfig[]  // 分组（嵌套表单项）
  [key: string]: unknown  // 其他自定义字段
}
```

### 支持的 FormItemType

| type 值 | 对应组件 | 用途 |
|---------|---------|------|
| `input` | Input | 单行文本输入 |
| `select` | Select | 下拉选择 |
| `switch` | Switch | 开关 |
| `radio` | RadioGroup | 单选组 |
| `upload` | Upload | 文件上传 |
| `uploadBtn` | UploadButton | 按钮式上传 |
| `dateRange` | DatePicker.RangePicker | 日期范围 |
| `dateTime` | DatePicker + TimePicker | 日期时间 |
| `timeRange` | TimePicker.RangePicker | 时间范围 |
| `timePicker` | TimePicker | 时间选择 |
| `colorPicker` | ColorPicker | 颜色选择 |
| `inputTag` | InputTag | 标签输入 |
| `autoComplete` | AutoComplete | 自动补全 |
| `aceEditor` | AceEditor | 代码编辑器 |
| `numberRange` | InputNumber Range | 数字范围 |
| `richTextEditor` | RichTextEditor | 富文本编辑器 |
| `custom` | — | 自定义渲染 |
| `specialConfig` | — | 特殊配置（JSON/列表等）|

### searchColumns 示例

```typescript
const searchColumns: FormTypes.BaseFormItemConfig[] = [
  { title: '姓名', field: 'name', type: 'input',
    rules: [rule.required()] },
  { title: '是否启用', field: 'isEnabled', type: 'select',
    attrs: { extra: { type: 'constant', key: 'common:boolean' }, showSearch: true } },
  { title: 'VIP等级', field: 'vipLevel', type: 'select',
    attrs: { extra: { type: 'remote', key: '/remoteTest' }, showSearch: true } },
  { title: '创建时间', field: 'createTime', type: 'dateRange' },
  { title: '金额范围', field: 'money', type: 'numberRange' },
]
```

**动态 searchColumns**（函数形式，根据已有搜索值动态返回）：

```typescript
searchColumns={(ctx) => [
  { title: 'A', field: 'a', type: 'select', attrs: { options: ctx.searchFormData.type === '1' ? [] : [] } },
  // ...
]}
```

---

## 4. tableColumns 格式

`Table.Column<T>[]`，每个元素定义一个表格列：

```typescript
interface Column<T = unknown> {
  title: string                      // 列标题
  dataIndex?: string                 // 数据字段（与 field 二选一）
  field?: string                     // 数据字段别名
  key?: string                       // 列唯一 key
  isKey?: boolean                    // 是否为主键
  dataType?: string                  // 数据类型，用于格式化，见下表
  width?: number | string            // 列宽
  sortable?: boolean                 // 是否可排序
  hide?: boolean                    // 是否隐藏
  copyable?: boolean                 // 是否显示复制按钮
  showTooltip?: boolean              // 内容溢出显示 Tooltip
  render?: (value: unknown, record: T, index: number) => ReactNode  // 自定义渲染
  attrs?: Record<string, unknown>    // 透传给 antd column 的属性
  [x: string]: unknown
}
```

### dataType 格式化类型

| dataType | 效果 |
|----------|------|
| `chinese` | 数字 → 中文读法（如金额显示） |
| `dateTime` | 时间戳/日期字符串 → 格式化日期时间 |
| `date` | 日期格式化 |
| `time` | 时间格式化 |
| `dict` | 字典翻译（需配合 `extra.type: 'remote'`） |
| `number` | 数字格式化 |
| `text` | 纯文本 |

### tableColumns 示例

```typescript
const tableColumns: Table.Column<DataType>[] = [
  { title: 'ID', field: 'id', isKey: true, hide: true },
  { title: '姓名', field: 'name', width: 120, sortable: true,
    render: (_, record) => <span style={{ color: 'red' }}>{record.name}</span> },
  { title: '创建时间', field: 'createDate', dataType: 'dateTime', sortable: true },
  { title: '状态', field: 'status', dataType: 'dict',
    extra: { type: 'remote', key: '/dict/status' } },
  { title: '备注', field: 'remark', showTooltip: true, copyable: true },
]
```

---

## 5. buttonColumns 格式

```typescript
type ButtonColumnFactory = ButtonColumn | ((ctx: TableButtonContext) => ButtonColumn)

interface ButtonColumn {
  title: string                                     // 按钮文案
  onClick: (args: Record<string, unknown>) => void | boolean | Promise<void | boolean>
  permission?: string                               // 权限路径（需通过 useAuthStore 校验）
  attrs?: Record<string, unknown>                   // antd Button 属性
  disabled?: boolean | ((args: Record<string, unknown>) => boolean)

  // ===== 以下为表单按钮（弹窗/抽屉） =====
  /** 表单字段配置，传了 columns 才会渲染为表单按钮 */
  columns?: FormTypes.BaseFormItemConfig[]
          | ((ctx: { formData: Record<string, unknown> } & Record<string, unknown>) => FormTypes.BaseFormItemConfig[])
  initModel?: (args: Record<string, unknown>) => Record<string, unknown> | Promise<Record<string, unknown>>
  useDrawer?: boolean                               // true=抽屉，false=弹窗
  direction?: 'top' | 'right' | 'bottom' | 'left'  // 抽屉方向
}
```

### 内置按钮工厂（`src/utils/tableUtils.ts`）

```typescript
import { ADD, EDIT, REMOVE, DEFAULT_BUTTON_FACTORIES } from '@/utils/tableUtils'

// 使用默认增删改按钮（需配合 modelConfigs）
<CrudTable buttonColumns={DEFAULT_BUTTON_FACTORIES} modelConfigs={modelConfigs} ... />

// 自定义按钮（传入 ButtonColumnFactory 数组）
const myButtons: ButtonColumnFactory[] = [
  ADD,           // 新增（自动用 modelConfigs 渲染表单）
  EDIT,          // 编辑（需选中一行）
  REMOVE,        // 删除（需选中至少一行）
  // 或自定义
  {
    title: '导出',
    attrs: { icon: <DownloadOutlined /> },
    onClick: async ({ selectedItems, search }) => {
      await exportExcel(selectedItems)
      await search?.()
    },
    disabled: () => selectedItems.length === 0
  }
]
```

---

## 6. modelConfigs 格式

用于新增/编辑表单，格式同 `BaseFormItemConfig`，通常包含：

```typescript
const modelConfigs: FormTypes.BaseFormItemConfig[] = [
  { title: 'ID', field: 'id', type: 'input', isKey: true },      // 主键字段
  { title: '名称', field: 'name', type: 'input', required: true,
    rules: [rule.required(), rule.maxLength(50)] },
  { title: '类型', field: 'type', type: 'select',
    attrs: { extra: { type: 'remote', key: '/dict/type' } } },
  { title: '附件', field: 'files', type: 'upload', attrs: { limit: 3 } },
  { title: '富文本', field: 'content', type: 'richTextEditor' },
]
```

> **自动处理：** `ADD` 工厂会自动 `hide` 自增主键字段；`EDIT` 工厂会自动 `disabled` 主键字段。

---

## 7. 列显隐持久化机制

### Store Key 规则（`useTableColumnStore`）

| store 值 | 语义 |
|----------|------|
| `undefined` | 用户未设置过 → 显示全部 |
| `[]` | 用户全部隐藏 → 显示为空 |
| 非空数组 | 仅显示数组中的 key |

### Key 命名规则

- **搜索项**：`item.field`
- **表格列**：`col.key ?? col.dataIndex ?? col.field ?? `col-${index}` `

### 实现位置

- **读取**：`CrudTable` 内部过滤 `columnsForTable` / `filteredSearchColumns`
- **写入**：`TableSettingIcon`（设置图标弹窗）调用 `setVisibleTableKeys` / `setVisibleSearchKeys`

---

## 8. 完整使用示例

```typescript
import CrudTable from '@/components/template/crudTable'
import type { Form as FormTypes } from '@/types'
import { rule } from '@/utils/formRulesUtil'
import { definePageMeta } from '@/hooks'
import { ADD, EDIT, REMOVE } from '@/utils/tableUtils'

interface DataType {
  key: string
  name: string
  age: number
  status: string
}

// 搜索字段
const searchColumns: FormTypes.BaseFormItemConfig[] = [
  { title: '姓名', field: 'name', type: 'input',
    rules: [rule.required()] },
  { title: '状态', field: 'status', type: 'select',
    attrs: { extra: { type: 'constant', key: 'common:boolean' } } },
  { title: '创建时间', field: 'createTime', type: 'dateRange' },
]

// 表格列
const tableColumns: Table.Column<DataType>[] = [
  { title: '姓名', field: 'name', sortable: true,
    render: (_, record) => <b>{record.name}</b> },
  { title: '年龄', field: 'age', dataType: 'number' },
  { title: '状态', field: 'status', dataType: 'dict',
    extra: { type: 'remote', key: '/dict/status' } },
  { title: '创建时间', field: 'createDate', dataType: 'dateTime' },
]

// 新增/编辑表单
const modelConfigs: FormTypes.BaseFormItemConfig[] = [
  { title: '姓名', field: 'name', type: 'input', required: true },
  { title: '年龄', field: 'age', type: 'input', attrs: { type: 'number' } },
]

definePageMeta({ path: 'system/user', title: '用户管理', parent: 'system', isMenu: true })

export default function UserPage() {
  return (
    <div style={{ height: '100%' }}>
      <CrudTable<DataType>
        searchColumns={searchColumns}
        tableColumns={tableColumns}
        buttonColumns={[ADD, EDIT, REMOVE]}
        modelConfigs={modelConfigs}
        requestPath="/api/user"
        initQuery
        selectable
        title="用户"
      />
    </div>
  )
}
```

---

## 9. 组件间接口速查

| 接口 | 来源 | 用途 |
|------|------|------|
| `CustomFormRef.formData` | `CustomForm` | 获取表单当前值 |
| `CustomFormRef.validateForm()` | `CustomForm` | 校验表单 |
| `CustomFormRef.updateFormValue(kv)` | `CustomForm` | 批量设值 |
| `SearchFormRef.searchData` | `SearchForm` | 获取过滤后的搜索数据（仅配置过的 field） |
| `BaseTableRef.search()` | `BaseTable` | 触发查询 |
| `BaseTableRef.paginationData` | `BaseTable` | 分页状态 |
| `CrudTableRef.search()` | `CrudTable` | 手动触发搜索（搜索表单+表格联动） |
| `TableButtonContext.selectedItems` | `tableUtils.ts` | 按钮工厂中访问选中行 |
| `TableButtonContext.search` | `tableUtils.ts` | 按钮工厂中触发刷新 |

---

## 10. 目录文件索引

| 文件 | 作用 |
|------|------|
| `src/components/template/crudTable/index.tsx` | CrudTable 主组件 |
| `src/components/template/crudTable/TableSettingIcon.tsx` | 列设置图标弹窗 |
| `src/components/template/crudTable/index.scss` | CrudTable 样式 |
| `src/components/common/searchForm/index.tsx` | SearchForm 搜索表单封装 |
| `src/components/common/form/index.tsx` | CustomForm 通用表单 |
| `src/components/common/form/formUtils.ts` | 表单工具函数 |
| `src/components/common/buttonLine/index.tsx` | ButtonLine 按钮行 |
| `src/components/common/formDialogButton/index.tsx` | 弹窗表单按钮 |
| `src/components/common/formDrawerButton/index.tsx` | 抽屉表单按钮 |
| `src/components/base/Table/index.tsx` | BaseTable 基础表格 |
| `src/utils/tableUtils.ts` | 表格按钮工厂（ADD/EDIT/REMOVE） |
| `src/types/form.d.ts` | Form 类型定义 |
| `src/types/table.d.ts` | Table 类型定义 |
| `src/store/useTableColumnStore.ts` | 列显隐持久化 Store |
| `src/store/useAuthStore.ts` | 权限校验 Store |
| `src/store/useDictStore.ts` | 字典数据 Store |
