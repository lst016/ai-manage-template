# UI 组件文档

> 本文档涵盖 `ai-manage-template` 项目中所有 UI 组件、类型定义和状态管理。
> 生成时间：2026-04-04

---

## 目录

- [1. 布局组件](#1-布局组件)
  - [SideMenu](#11-sidemenutsx---侧边栏菜单)
  - [KeepAlive](#12-keepalivetsx---页面缓存)
  - [PageTabs](#13-pagetabstsx---标签页管理)
  - [Layout](#14-layouttsx---主布局)
  - [PageLoading](#15-pagelogingtsx---加载页面)
  - [SettingModal](#16-settingmodal---设置弹窗)
- [2. 通用组件](#2-通用组件)
  - [NavLink](#21-navlinktsx---导航链接)
  - [ButtonLine](#22-buttonline---按钮行组件)
  - [CustomForm](#23-customform---表单组件)
  - [SearchForm](#24-searchform---搜索表单)
  - [BaseTable](#25-basetable---基础表格)
- [3. 业务模板组件](#3-业务模板组件)
  - [CrudTable](#31-crudtable---crud-表格模板)
  - [StreamChatPanel](#32-streamchatpanel---ai-聊天面板)
- [4. 类型定义](#4-类型定义)
  - [Form 类型](#41-form-类型)
  - [Table 类型](#42-table-类型)
  - [Global 类型](#43-global-类型)
- [5. 状态管理](#5-状态管理)
  - [useAuthStore](#51-useauthstore---认证状态)
  - [usePageStore](#52-usepagestore---页面状态)
  - [useTableColumnStore](#53-usetablecolumnstore---表格列状态)
  - [useDictStore](#54-usedictstore---字典状态)
- [6. 组件依赖关系图](#6-组件依赖关系图)

---

## 1. 布局组件

### 1.1 SideMenu.tsx - 侧边栏菜单

**文件路径：** `src/components/layout/SideMenu.tsx`

**功能：** 根据权限和页面元数据动态渲染侧边栏菜单，支持中文拼音搜索。

#### 依赖的 Store

| Store | 字段 | 用途 |
|-------|------|------|
| `useAppStore` | `lang` | 当前语言（影响拼音搜索） |
| `useAppStore` | `collapsed` | 菜单是否折叠（折叠时隐藏搜索框） |
| `usePageStore` | `metas` | 页面元数据（生成菜单树） |
| `useAuthStore` | `permissionPaths` | 用户有权限的路径（过滤菜单） |

#### 核心逻辑

1. **页面树构建**：通过 `buildPageTree(metas, permissionPaths)` 将平铺的页面元数据转换为树形结构
2. **拼音搜索**：当 `lang === 'zh'` 时，支持按汉字拼音过滤菜单项（依赖 `pinyin-pro`）
3. **菜单激活**：`selectedKeys` 根据 `location.pathname` 自动高亮，`defaultOpenKeys` 根据路径层级自动展开

#### 使用示例

```tsx
// 组件在 Layout 中直接使用，无需传参
<SideMenu />
```

---

### 1.2 KeepAlive.tsx - 页面缓存

**文件路径：** `src/components/layout/KeepAlive.tsx`

**功能：** 实现多标签页的"页面缓存"——所有已打开的 Tab 页面都会渲染，但只有 `activeTab` 可见。其余页面通过 `display: none` 隐藏而非销毁，保留状态。

#### 依赖的 Store

| Store | 字段 | 用途 |
|-------|------|------|
| `usePageStore` | `tabs` | 所有已打开的标签页列表 |
| `usePageStore` | `activeTab` | 当前激活的标签页 key |
| `useAppStore` | `lang` | 当前语言（触发重渲染） |

#### 核心机制

- 通过 `TabContext.Provider` 为每个 Tab 注入当前路径和查询参数
- 通过 `pageComponentMap`（`@/routes/pageModules`）根据路径查找对应的页面组件
- `createElement(Comp)` 动态渲染组件

#### 使用示例

```tsx
// 通常在 Layout 的 Content 区域使用
<div style={{ height: '100%', width: '100%', overflow: 'hidden' }}>
  <KeepAlive />
</div>
```

---

### 1.3 PageTabs.tsx - 标签页管理

**文件路径：** `src/components/layout/PageTabs.tsx`

**功能：** 渲染顶部标签页栏，支持右键菜单（关闭其他/关闭右侧/关闭所有）。

#### 依赖的 Store

| Store | 字段 | 用途 |
|-------|------|------|
| `usePageStore` | `tabs` | 标签页列表 |
| `usePageStore` | `activeTab` | 当前激活 |
| `usePageStore` | `metas` | 页面元数据 |
| `usePageStore` | `addTab` | 添加标签页 |
| `usePageStore` | `removeTab` | 移除标签页 |
| `usePageStore` | `setActiveTab` | 激活标签页 |
| `usePageStore` | `closeOthers` | 关闭其他 |
| `usePageStore` | `closeRight` | 关闭右侧 |
| `usePageStore` | `closeAll` | 关闭所有 |

#### 核心机制

1. **自动注册 Tab**：监听 `location.pathname` 变化，自动调用 `addTab` 注册新标签页
2. **多开支持**：通过 `multiOpen` + `query` 参数判断是否允许同一路径多次打开
3. **右键菜单**：右键点击 Tab 显示关闭操作菜单

#### 使用示例

```tsx
// 在 Layout 中配合 KeepAlive 使用
<Header>...</Header>
<PageTabs />
<Content>
  <KeepAlive />
</Content>
```

---

### 1.4 Layout.tsx - 主布局

**文件路径：** `src/layouts/Layout.tsx`

**功能：** 应用主布局容器，根据 URL 参数渲染不同布局模式。

#### 三种布局模式

| 模式 | URL 参数 | 场景 |
|------|----------|------|
| **标准布局** | 默认 | 完整后台管理界面（侧边栏 + 标签页 + 内容） |
| **Iframe 布局** | `?isIframe=true` | 内嵌在外部系统的单页面（无侧边栏/Header） |
| **Iframe+标签页布局** | `?isIframeTabPage=true` | 内嵌但需要标签页的场景 |

#### 子组件结构

```
Layout
├── Header（顶栏：折叠按钮 + 标题 + 头像下拉菜单）
├── AppSider
│   └── SideMenu（侧边栏菜单）
├── PageTabs（标签页）
├── Content
│   └── KeepAlive（页面缓存）
└── SettingModal（设置弹窗）
```

---

### 1.5 PageLoading.tsx - 加载页面

**文件路径：** `src/layouts/PageLoading.tsx`

**功能：** 全屏加载遮罩，显示登录中的 loading 状态。

#### 视觉效果

- 半透明黑色遮罩（`rgba(0,0,0,0.5)`）
- 居中白色 Spin 加载指示器（48px）
- 固定文案"登录中，请稍候..."

#### 使用示例

```tsx
// 通常在路由守卫中使用（认证跳转前显示）
{isLoading && <PageLoading />}
```

---

### 1.6 SettingModal - 设置弹窗

**文件路径：** `src/components/layout/SettingModal.tsx`

#### SettingModalRef 接口

```typescript
export interface SettingModalRef {
  open: () => void   // 打开弹窗
  close: () => void  // 关闭弹窗
}
```

#### 支持的设置项

| 设置项 | 类型 | 选项 |
|--------|------|------|
| 表格间距 | `tableSpacing` | small / large |
| 字体大小 | `fontSize` | small / medium / large |
| 语言 | `lang` | zh（中文）/ en（English） |
| 时区 | `timeZone` | UTC-8 ~ UTC+12 |

#### 使用示例

```tsx
const settingModalRef = useRef<SettingModalRef>(null)

// 头像下拉菜单中触发
<Dropdown menu={{ items: [{ key: '1', label: '设置', onClick: () => settingModalRef.current?.open() }] }}>

// 在 Layout 中渲染
<SettingModal ref={settingModalRef} />
```

---

## 2. 通用组件

### 2.1 NavLink.tsx - 导航链接

**文件路径：** `src/components/common/NavLink/index.tsx`

**功能：** 编程式导航链接，通过 `navigateTo` 实现 SPA 内部路由跳转（阻止浏览器默认跳转行为）。

#### Props

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `path` | `string` | ✅ | 目标路径 |
| `query` | `Record<string, string \| number>` | ❌ | URL 查询参数 |
| `children` | `React.ReactNode` | ✅ | 链接内容 |
| `style` | `React.CSSProperties` | ❌ | 自定义样式 |

#### 使用示例

```tsx
<NavLink path="/users" query={{ id: 1 }}>
  查看用户
</NavLink>
```

---

### 2.2 ButtonLine - 按钮行组件

**文件路径：** `src/components/common/buttonLine/index.tsx`

**功能：** 渲染一组操作按钮，支持普通按钮和表单按钮（Dialog/Drawer）。

#### ButtonColumn 配置对象

```typescript
export interface ButtonColumn {
  title: string                                    // 按钮文案
  onClick: (args: Record<string, unknown>) => void | Boolean | Promise<void | Boolean>  // 点击回调
  permission?: string                             // 权限路径（自动过滤）
  attrs?: Record<string, unknown>                  // 传递给 Button 的属性
  disabled?: boolean | ((args: Record<string, unknown>) => boolean)  // 是否禁用
  // 以下为表单按钮配置（定义了 columns 时生效）
  columns?: FormTypes.BaseFormItemConfig[] | ((context) => FormTypes.BaseFormItemConfig[])
  initModel?: (args: Record<string, unknown>) => Record<string, unknown> | Promise<Record<string, unknown>>  // 初始值
  useDrawer?: boolean                              // 使用 Drawer 而非 Dialog
  direction?: 'top' | 'right' | 'bottom' | 'left'  // Drawer 方向
}
```

#### ButtonLineRef

```typescript
export interface ButtonLineRef {
  isSelectableNeeded: () => boolean  // 是否需要展示表格多选
}
```

#### ButtonLineProps

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `columns` | `ButtonColumn[] \| ((args) => ButtonColumn[])` | ✅ | 按钮配置数组或函数 |
| `buttonArguments` | `Record<string, unknown>` | ❌ | 传递给按钮回调和 columns 函数的参数 |
| `buttonCallback` | `(item: ButtonColumn) => void` | ❌ | 按钮点击后的回调 |
| `ref` | `React.Ref<ButtonLineRef>` | ❌ | 组件 ref |

#### 权限过滤

按钮的 `permission` 字段会通过 `useAuthStore.checkPathPermission()` 自动过滤，无权限的按钮不渲染。

#### 使用示例

```tsx
const columns: ButtonColumn[] = [
  {
    title: '新增',
    permission: '/user/add',
    onClick: () => console.log('add'),
    columns: [  // 定义表单字段后会变成 FormDialog/Drawer 按钮
      { title: '姓名', field: 'name', type: 'input', required: true }
    ],
    initModel: () => ({ status: 1 })
  },
  {
    title: '删除',
    permission: '/user/delete',
    onClick: () => {},
    disabled: (_, selected) => selected.length === 0  // 依赖选中的行
  }
]

<ButtonLine columns={columns} buttonArguments={{ selected: rows }} />
```

---

### 2.3 CustomForm - 表单组件

**文件路径：** `src/components/common/form/index.tsx`

**功能：** 高度可配置的动态表单组件，支持表单项类型、联动依赖、动态数组、布局控制等。

#### CustomFormRef

```typescript
export interface CustomFormRef {
  formData: Record<string, unknown>   // 当前表单值（getter）
  validateForm: () => Promise<boolean>  // 验证表单
  resetForm: () => void               // 重置表单
  updateFormValue: (keyValue: Record<string, unknown>) => void  // 更新字段值
}
```

#### CustomFormProps

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `columns` | `FormTypes.BaseFormItemConfig[]` | **必填** | 表单字段配置数组 |
| `defaultValues` | `Record<string, unknown>` | `{}` | 表单默认值 |
| `inline` | `boolean` | `false` | 行内布局（`layout: inline`） |
| `labelWidth` | `number \| string` | `'auto'` | 标签宽度 |
| `labelAlign` | `'left' \| 'right'` | `'right'` | 标签对齐方式 |
| `colSpan` | `object` | - | Col 栅格配置 |
| `noLabel` | `boolean` | `false` | 隐藏所有标签 |
| `autoLabelWidth` | `boolean` | `false` | 自动计算标签宽度 |
| `children` | `React.ReactNode` | - | 自定义内容（渲染在 Form 内部） |

#### 支持的表单项类型（FormItemType）

| type 值 | 描述 |
|---------|------|
| `input` | 单行文本输入（默认） |
| `textarea` | 多行文本 |
| `select` | 下拉选择 |
| `switch` | 开关 |
| `radio` | 单选 |
| `upload` | 文件上传 |
| `uploadBtn` | 上传按钮 |
| `dateRange` | 日期范围 |
| `dateTime` | 日期时间 |
| `timeRange` | 时间范围 |
| `timePicker` | 时间选择 |
| `colorPicker` | 颜色选择 |
| `inputTag` | 标签输入 |
| `autoComplete` | 自动完成 |
| `aceEditor` | 代码编辑器 |
| `numberRange` | 数字范围 |
| `richTextEditor` | 富文本编辑器 |
| `custom` | 自定义渲染 |

#### BaseFormItemConfig 关键字段

```typescript
interface BaseFormItemConfig {
  title: string              // 字段标签
  field: string             // 字段名
  type?: FormItemType       // 字段类型
  required?: boolean        // 是否必填
  attrs?: object           // 透传给表单项的属性
  defaultValue?: unknown    // 默认值
  render?: React.ReactNode  // 自定义渲染（type=custom 时）
  hide?: boolean            // 隐藏字段
  visible?: boolean         // 控制显隐（默认 true）
  rules?: Rule[]            // 表单验证规则
  labelWidth?: string | number
  tip?: string              // 问号图标提示
  bottomTip?: string | { content: string; type?: 'html' | 'text' }
  dependencies?: string[]   // 依赖字段（被依赖字段变化时清空当前字段）
  dynamic?: boolean | { max?: number; min?: number; addText?: string }  // 动态数组
  noFormItem?: boolean      // 不渲染 Form.Item（纯自定义布局）
  colSpan?: object          // Col 栅格配置
  children?: BaseFormItemConfig[]  // 分组嵌套
}
```

#### 使用示例

```tsx
const formRef = useRef<CustomFormRef>(null)

const columns: FormTypes.BaseFormItemConfig[] = [
  { title: '用户名', field: 'username', type: 'input', required: true },
  { title: '状态', field: 'status', type: 'select', required: true,
    attrs: { options: [{ value: 1, label: '启用' }, { value: 0, label: '禁用' }] }
  },
  { title: '创建时间', field: 'createdAt', type: 'dateTime' },
  {
    title: '动态标签',
    field: 'tags',
    dynamic: { max: 5, min: 1, addText: '新增标签' },
    defaultValue: ['']
  }
]

const handleSubmit = async () => {
  const valid = await formRef.current?.validateForm()
  if (valid) {
    console.log(formRef.current?.formData)
  }
}

<CustomForm ref={formRef} columns={columns} defaultValues={{ status: 1 }} />
```

---

### 2.4 SearchForm - 搜索表单

**文件路径：** `src/components/common/searchForm/index.tsx`

**功能：** 封装了 `CustomForm`，提供"查询/重置/展开收起"能力，通常与表格组件配合使用。

#### SearchFormRef

```typescript
export interface SearchFormRef {
  formRef: React.RefObject<CustomFormRef | null>    // 内部 Form 的 ref
  searchFormData: Record<string, unknown>            // getter：含 extraSearchData 的完整数据
  searchData: Record<string, unknown>                 // getter：仅表单字段数据
  validateForm: () => Promise<boolean>
  resetForm: () => void
  columns: FormTypes.BaseFormItemConfig[]            // 当前实际使用的 columns
}
```

#### SearchFormProps

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `columns` | `BaseFormItemConfig[] \| ((data) => BaseFormItemConfig[])` | ✅ | 搜索字段配置 |
| `defaultValues` | `Record<string, unknown>` | ❌ | 默认值 |
| `search` | `() => void \| Promise<void>` | ❌ | 自定义查询逻辑 |
| `reset` | `() => void` | ❌ | 重置回调 |
| `extraSearchData` | `Record<string, unknown>` | ❌ | 额外的查询参数（合并到 searchData 中） |
| `onSearchDataChange` | `(data) => void` | ❌ | 搜索数据变化回调 |
| `leftButtons` | `React.ReactNode` | ❌ | 左侧按钮区 |
| `rightButtons` | `React.ReactNode` | ❌ | 右侧按钮区 |
| `extraButtons` | `React.ReactNode` | ❌ | 最右侧额外按钮 |
| `settingIcon` | `React.ReactNode` | ❌ | 列设置图标 |
| `ref` | `React.Ref<SearchFormRef>` | ❌ | 组件 ref |

#### 使用示例

```tsx
const searchFormRef = useRef<SearchFormRef>(null)

const columns = [
  { title: '用户名', field: 'username', type: 'input' },
  { title: '状态', field: 'status', type: 'select', attrs: { options: [...] } }
]

<SearchForm
  ref={searchFormRef}
  columns={columns}
  search={handleSearch}
  leftButtons={<Button>自定义按钮</Button>}
/>
```

---

### 2.5 BaseTable - 基础表格

**文件路径：** `src/components/base/Table/index.tsx`

**功能：** 基于 Ant Design Table 的二次封装，支持列配置、远程字典、分页、排序、行选择等。

#### BaseTableRef

```typescript
export interface BaseTableRef<T = object> {
  search: () => Promise<void>                         // 手动触发查询
  clearSelectedItems: () => void                     // 清空选择
  selectedItems: T[]                                 // 当前选择的行数据
  paginationData: Table.Pagination                    // 分页信息
  datasource: T[]                                     // 当前表格数据
}
```

#### BaseTableProps

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `columns` | `Table.Column<T>[] \| ((searchForm) => Table.Column<T>[])` | **必填** | 列配置 |
| `searchForm` | `object` | `{}` | 搜索参数（变化时自动触发查询） |
| `requestPath` | `string` | `''` | 数据请求路径 |
| `pageSize` | `number` | `25` | 默认每页条数 |
| `pageSizes` | `number[]` | `[25,50,100,150,200]` | 每页条数选项 |
| `showPagination` | `boolean` | `true` | 是否显示分页 |
| `selectable` | `boolean` | `false` | 是否可选择 |
| `size` | `'small' \| 'middle' \| 'large'` | `'small'` | 表格尺寸 |
| `height` | `number` | `400` | 表格容器高度（px） |
| `rowKey` | `string \| ((row) => string)` | - | 行唯一标识 |
| `processSearchData` | `(param) => object` | - | 查询前处理参数 |
| `onBeforeSearch` | `() => void` | - | 查询前回调 |
| `onSelectedItemsChange` | `(items: T[]) => void` | - | 选择变化回调 |
| `initQuery` | `boolean` | `true` | 挂载时是否自动查询 |
| `ref` | `React.Ref<BaseTableRef<T>>` | - | 组件 ref |

#### Table.Column 配置

```typescript
interface Column<T = unknown> {
  title: string                    // 列标题
  dataIndex?: string               // 数据字段（与 field 二选一）
  field?: string                   // 同 dataIndex
  dataType?: string                // 数据类型（dict/number/dateTime/...）
  width?: number | string          // 列宽
  render?: (value, record, index) => ReactNode  // 自定义渲染
  attrs?: object                   // 透传给列的配置
  hide?: boolean                   // 隐藏列
  copyable?: boolean               // 是否可复制
  showTooltip?: boolean            // 溢出时显示 Tooltip
  sortable?: boolean               // 是否可排序
}
```

#### 字典列示例

```typescript
const columns: Table.Column[] = [
  { title: '状态', field: 'status', dataType: 'dict', extra: { type: 'remote', key: '/dict/status' } }
]
// 会自动调用 useDictStore.fetchRemoteDict('/dict/status')
```

#### 使用示例

```tsx
const tableRef = useRef<BaseTableRef>(null)

const columns: Table.Column[] = [
  { title: 'ID', field: 'id', isKey: true },
  { title: '用户名', field: 'username', copyable: true, showTooltip: true },
  { title: '状态', field: 'status', dataType: 'dict', extra: { type: 'remote', key: '/dict/status' } },
  { title: '操作', render: (_, record) => <Button onClick={() => handleEdit(record)}>编辑</Button> }
]

<BaseTable
  ref={tableRef}
  columns={columns}
  searchForm={searchParams}
  requestPath="/api/users"
  selectable
  height={600}
/>
```

---

## 3. 业务模板组件

### 3.1 CrudTable - CRUD 表格模板

**文件路径：** `src/components/template/crudTable/index.tsx`

**功能：** 将 SearchForm + ButtonLine + BaseTable 组合成一个完整的 CRUD 页面模板，是业务开发中最常用的组件。

#### CrudTableRef

```typescript
export interface CrudTableRef<T = object> {
  search: () => Promise<void>              // 触发查询
  clearSelectedItems: () => void           // 清空选择
  selectedItems: T[]                       // 选中的行
  searchFormRef: React.RefObject<SearchFormRef | null>  // 搜索表单 ref
  paginationData: Table.Pagination          // 分页数据
  datasource: T[]                          // 表格数据
}
```

#### CrudTableProps

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `searchColumns` | `BaseFormItemConfig[] \| ((data) => BaseFormItemConfig[])` | ❌ | 搜索表单字段 |
| `tableColumns` | `Table.Column[] \| ((ctx) => Table.Column[])` | ✅ | 表格列配置 |
| `buttonColumns` | `ButtonColumnFactory[]` | ❌ | 操作按钮（左侧） |
| `extraButtonColumns` | `ButtonColumnFactory[]` | ❌ | 额外按钮（右侧） |
| `initQuery` | `boolean` | `false` | 挂载时自动查询 |
| `title` | `string` | ❌ | 页面标题（传给按钮工厂函数） |
| `extraHeight` | `number` | `0` | 额外高度补偿 |
| `tableAttrs` | `object` | ❌ | 透传给 BaseTable 的属性 |
| `reset` | `() => void` | ❌ | 重置回调 |
| `requestPath` | `string` | '' | 数据请求路径 |
| `selectable` | `boolean` | `false` | 是否多选 |
| `rowKey` | `string \| ((row) => string)` | - | 行唯一标识 |
| `processSearchData` | `(param) => object` | - | 查询参数处理 |
| `extraButtons` | `React.ReactNode` | ❌ | 额外按钮（SearchForm 右侧） |
| `injectValues` | `Record<string, unknown>` | ❌ | 注入到搜索表单的初始值 |
| `modelConfigs` | `FormTypes.BaseFormItemConfig[]` | ❌ | 模型配置（传给按钮工厂） |
| `showSettingIcon` | `boolean` | `true` | 是否显示列设置图标 |
| `ref` | `React.Ref<CrudTableRef<T>>` | ❌ | 组件 ref |

#### TableButtonContext（按钮工厂函数参数）

```typescript
interface TableButtonContext {
  modelConfigs: FormTypes.BaseFormItemConfig[]
  pageTitle?: string
  requestPath?: string
  selectedItems: object[]
  searchForm: Record<string, unknown>   // 当前搜索条件
  search: () => Promise<void>             // 触发查询
}
```

#### 内部组件结构

```
CrudTable
├── SearchForm（搜索表单区）
│   ├── leftButtons: ButtonLine（操作按钮）
│   └── rightButtons: ButtonLine（右侧按钮）
├── BaseTable（数据表格）
└── TableSettingIcon（列设置，可选）
```

#### 使用示例

```tsx
const crudRef = useRef<CrudTableRef>(null)

const searchColumns = [
  { title: '用户名', field: 'username', type: 'input' },
  { title: '状态', field: 'status', type: 'select' }
]

const tableColumns: Table.Column[] = [
  { title: 'ID', field: 'id', isKey: true },
  { title: '用户名', field: 'username' },
  { title: '操作',
    render: (_, record) => (
      <Space>
        <Button onClick={() => handleEdit(record)}>编辑</Button>
        <Button onClick={() => handleDelete(record)}>删除</Button>
      </Space>
    )
  }
]

const buttonColumns: ButtonColumnFactory[] = [
  (ctx) => [
    {
      title: '新增',
      permission: '/user/add',
      onClick: () => {},
      columns: [{ title: '姓名', field: 'name', type: 'input' }]
    }
  ]
]

<CrudTable
  ref={crudRef}
  searchColumns={searchColumns}
  tableColumns={tableColumns}
  buttonColumns={buttonColumns}
  requestPath="/api/users"
  initQuery
  selectable
  showSettingIcon
/>
```

---

### 3.2 StreamChatPanel - AI 聊天面板

**文件路径：** `src/components/template/xChat/StreamChatPanel.tsx`

**功能：** 基于 Ant Design X 的流式 AI 聊天面板，支持自然语言查询数据库。

#### StreamChatPanelProps

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `tableName` | `string` | ✅ | 目标表名 |
| `onQueryChange` | `(conditions, orders) => void` | ❌ | AI 返回查询条件时的回调 |
| `onConfigChange` | `(config) => void` | ❌ | AI 返回表格配置时的回调 |

#### 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_NEW_API_BASE` | `http://localhost:5337/v1` | AI API 地址 |
| `VITE_NEW_API_MODEL` | `MiniMax-M2.7-highspeed` | 默认模型 |
| `VITE_NEW_API_KEY` | `''` | API Key |

#### AI 响应处理流程

1. 用户发送消息 → `agent.request()` → 流式接收 AI 回复
2. AI 回复完成后调用 `naturalQuery({ message, tableName })` 解析 AI 响应
3. 解析出 `conditions` 和 `orders` → 触发 `onQueryChange`
4. 解析出 `tableConfig` → 触发 `onConfigChange`

#### 使用示例

```tsx
<StreamChatPanel
  tableName="users"
  onQueryChange={(conditions, orders) => {
    console.log('查询条件:', conditions)
    console.log('排序条件:', orders)
    // 更新 CrudTable 的搜索条件
  }}
  onConfigChange={(config) => {
    console.log('表格配置:', config)
    // 更新表格列配置
  }}
/>
```

---

## 4. 类型定义

### 4.1 Form 类型

**文件路径：** `src/types/form.d.ts`

#### FormItemType（字段类型枚举）

```typescript
type FormItemType =
  | 'input'       // 文本输入
  | 'select'      // 下拉选择
  | 'switch'      // 开关
  | 'radio'       // 单选
  | 'upload'      // 文件上传
  | 'uploadBtn'   // 上传按钮
  | 'custom'      // 自定义
  | 'dateRange'   // 日期范围
  | 'dateTime'    // 日期时间
  | 'timeRange'   // 时间范围
  | 'timePicker'  // 时间选择
  | 'colorPicker' // 颜色选择
  | 'inputTag'    // 标签输入
  | 'autoComplete' // 自动完成
  | 'aceEditor'   // 代码编辑器
  | 'numberRange' // 数字范围
  | 'richTextEditor' // 富文本
```

#### BaseFormItemConfig（表单字段配置）

```typescript
interface BaseFormItemConfig {
  title: string              // 字段标签
  field: string              // 字段名
  type?: FormItemType        // 字段类型，默认 'input'
  required?: boolean         // 是否必填
  attrs?: InputAttrs | SelectAttrs | Record<string, unknown>  // 表单项属性
  defaultValue?: unknown     // 默认值
  render?: React.ReactNode   // 自定义渲染（type=custom）
  hide?: boolean             // 隐藏字段
  visible?: boolean          // 控制显隐
  rules?: Rule[]             // 验证规则
  labelWidth?: string | number  // 标签宽度
  tip?: string               // 问号提示
  bottomTip?: string | { content: string; type?: 'html' | 'text' }  // 底部提示
  dependencies?: string[]    // 依赖字段
  dynamic?: boolean | { max?: number; min?: number; addText?: string }  // 动态数组
  [key: string]: unknown     // 其他自定义字段
  children?: BaseFormItemConfig[]  // 嵌套分组
}
```

#### DictAttrs（字典配置）

```typescript
interface DictAttrs {
  type?: 'constant' | 'remote'        // 字典类型
  key?: string                        // 字典 key
  remoteMethod?: (params) => Promise<Record<string, unknown>[]>
  parseList?: (list: unknown[]) => { value: string | number; label: string }[]
  multiple?: boolean
  symbol?: ',' | '|' | ' '
}
```

---

### 4.2 Table 类型

**文件路径：** `src/types/table.d.ts`

#### Column（表格列配置）

```typescript
interface Column<T = unknown> {
  title: string                                    // 列标题
  dataIndex?: string                               // 数据字段
  field?: string                                   // 同 dataIndex
  isKey?: boolean                                  // 是否为主键
  dataType?: string                                // 数据类型
  width?: number | string                          // 列宽
  render?: (value: unknown, record: T, index: number) => React.ReactNode  // 自定义渲染
  attrs?: Record<string, unknown>                  // 列配置属性
  hide?: boolean                                   // 隐藏列
  visible?: boolean                                // 控制显隐
  copyable?: boolean                               // 可复制
  showTooltip?: boolean                            // 溢出显示 Tooltip
  sortable?: boolean                               // 可排序
  [x: string]: unknown                             // 其他自定义字段
}
```

#### Pagination（分页配置）

```typescript
interface Pagination {
  current?: number
  currentPage?: number      // 当前页
  total: number             // 总条数
  pageSize: number          // 每页条数
  pageSizes?: number[]      // 每页条数选项
  sortConditions?: unknown[]  // 排序条件
}
```

---

### 4.3 Global 类型

**文件路径：** `src/types/global.ts`

#### NestedRoute（嵌套路由）

```typescript
interface NestedRoute {
  path: string
  title: string
  icon?: ReactNode
  index?: number
  children?: NestedRoute[]
  meta?: { showNestedHeader?: boolean }
}
```

#### ResultBean（通用响应格式）

```typescript
interface ResultBean<T = unknown> {
  code: number              // 状态码
  data: T                   // 响应数据
  message?: string           // 消息
}
```

#### PageConfig（页面配置）

```typescript
interface PageConfig {
  name: string               // 页面标识符
  path: string               // 页面路径
  title?: string             // 页面标题
  params?: unknown           // 页面参数
  closable?: boolean         // 是否可关闭
  content?: ReactNode        // 页面内容
  isDefault?: boolean        // 是否默认选中
  icon?: ReactNode           // 页面图标
}
```

---

## 5. 状态管理

### 5.1 useAuthStore - 认证状态

**文件路径：** `src/store/useAuthStore.ts`

**存储 Key：** `auth`（localStorage 持久化）

#### State

```typescript
interface AuthState {
  userInfo: UserInfo              // 用户信息
  timeZone: number                // 时区偏移（默认 8）
  permissionPaths: string[]        // 用户有权限的路径列表
  onlineTime: string              // 在线时长
  lastLoginTime: string | null    // 上次登录时间
}
```

#### Actions

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `initialize` | - | `Promise<void>` | 从 `/menu` API 获取权限路径 |
| `checkPathPermission` | `path: string` | `boolean` | 检查路径是否有权限（内置 `/404`, `/login`, `/main`） |
| `checkPagePermission` | `path, currentPath` | `boolean` | 检查页面权限 |
| `logout` | - | `void` | 清除认证并跳转 `/login` |
| `modifyUserInfo` | `data: Partial<UserInfo>` | `void` | 更新用户信息 |
| `clearAuth` | - | `void` | 清除所有认证状态 |

#### 数据流

```
初始化 → initialize() → request('/menu') → permissionPaths
权限检查 → checkPathPermission(path) → permissionPaths.includes(path)
退出登录 → logout() → clearAuth() → window.location.href = '/login'
```

---

### 5.2 usePageStore - 页面状态

**文件路径：** `src/store/usePageStore.ts`

**非持久化**（内存存储）

#### State

```typescript
interface PageState {
  metas: Record<string, PageMeta>   // 页面元数据映射
  tabs: TabItem[]                    // 已打开的标签页
  activeTab: string                  // 当前激活的标签页 key
}
```

#### TabItem 结构

```typescript
interface TabItem {
  path: string                       // 页面路径
  tabKey: string                     // 标签唯一 key
  title: string                      // 标签显示标题
  query?: Record<string, string>    // URL 查询参数
  closable?: boolean                 // 是否可关闭（默认 true）
  multiOpen?: boolean               // 是否允许同一路径多次打开
}
```

#### Actions

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `setMeta` | `meta: PageMeta` | `void` | 注册/更新页面元数据 |
| `addTab` | `tab: Omit<TabItem, 'tabKey'>` | `void` | 添加标签页 |
| `removeTab` | `tabKey: string` | `void` | 移除标签页 |
| `setActiveTab` | `tabKey: string` | `void` | 激活标签页 |
| `closeOthers` | `tabKey: string` | `void` | 关闭除指定标签和固定标签外的所有 |
| `closeRight` | `tabKey: string` | `void` | 关闭指定标签右侧所有 |
| `closeAll` | - | `void` | 关闭所有（保留固定标签） |

#### buildPageTree 工具函数

```typescript
buildPageTree(metas: Record<string, PageMeta>, permissionPaths: string[]): PageTreeNode[]
```

将平铺的页面元数据根据 `parent` 关系构建成树形结构，并按权限过滤。

#### 数据流

```
路由变化 → useEffect → addTab()
Tab 点击 → setActiveTab() → navigate()
关闭 Tab → removeTab() → 更新 activeTab
```

---

### 5.3 useTableColumnStore - 表格列状态

**文件路径：** `src/store/useTableColumnStore.ts`

**存储 Key：** `table-column-visibility`（localStorage 持久化）

#### VisibilityEntry 结构

```typescript
interface VisibilityEntry {
  tableKeys?: string[]         // 可见的表格列 key 列表
  searchKeys?: string[]        // 可见的搜索项 field 列表
  tableColumns?: StoredTableColumn[]  // 表格列完整快照
  searchColumns?: StoredSearchColumn[]  // 搜索项完整快照
  searchOrder?: string[]       // 搜索项展示顺序
  tableOrder?: string[]        // 表格列展示顺序
}
```

> `undefined` = 未设置（显示全部），`[]` = 全部隐藏，非空数组 = 仅显示这些

#### State

```typescript
byRequestPath: Record<string, VisibilityEntry>  // 每个请求路径对应的列配置
```

#### Actions

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `setVisibleTableKeys` | `(requestPath, keys, columnsSnapshot?)` | `void` | 设置可见的表格列 |
| `setVisibleSearchKeys` | `(requestPath, keys, columnsSnapshot?)` | `void` | 设置可见的搜索项 |
| `setSearchOrder` | `(requestPath, orderedKeys)` | `void` | 设置搜索项顺序 |
| `setTableOrder` | `(requestPath, orderedKeys)` | `void` | 设置表格列顺序 |

#### 辅助 Hooks

```typescript
useVisibleTableKeys(requestPath: string): string[] | undefined
useVisibleSearchKeys(requestPath: string): string[] | undefined
```

#### 数据流

```
CrudTable → TableSettingIcon → setVisibleTableKeys/setTableOrder
→ byRequestPath[requestPath] 更新
→ localStorage 持久化
→ 下次访问自动恢复列配置
```

---

### 5.4 useDictStore - 字典状态

**文件路径：** `src/store/useDictStore.ts`

**非持久化**（内存缓存）

#### State

```typescript
interface DictState {
  constant: Record<string, SelectOption[]>   // 常量字典
  remote: Record<string, SelectOption[]>       // 远程字典（按 key 缓存）
  loading: Record<string, boolean>            // 每个 key 的加载状态
}
```

#### Actions

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `getDict` | `(type, key)` | `SelectOption[]` | 获取字典列表（constant 或 remote） |
| `fetchRemoteDict` | `key: string` | `Promise<SelectOption[]>` | 远程获取字典（自动缓存） |

#### fetchRemoteDict 逻辑

1. 检查缓存（`remote[key]`），有则直接返回
2. 检查加载中（`loading[key]`），正在加载则返回空
3. 发送 POST 请求到 `key` 路径获取数据
4. 格式化为 `{ value, label }` 数组并缓存
5. 返回列表

#### 使用方式

```typescript
// 在 BaseTable 列配置中通过 extra 引用
{ title: '状态', field: 'status', dataType: 'dict', extra: { type: 'remote', key: '/dict/status' } }

// 在表单 Select 中使用
{ title: '状态', field: 'status', type: 'select', attrs: { extra: { type: 'remote', key: '/dict/status' } } }
```

---

## 6. 组件依赖关系图

```
Layout
├── AppSider
│   └── SideMenu
│       ├── useAppStore (lang, collapsed)
│       ├── usePageStore (metas)
│       └── useAuthStore (permissionPaths)
├── PageTabs
│   └── usePageStore (tabs, activeTab, metas, actions)
├── KeepAlive
│   ├── usePageStore (tabs, activeTab)
│   ├── useAppStore (lang)
│   └── pageComponentMap (@/routes/pageModules)
├── Header
│   ├── useAppStore (lang)
│   └── useAuthStore
└── SettingModal
    └── useAppStore (lang, timeZone, commonSetting)

CrudTable（业务核心模板）
├── SearchForm
│   └── CustomForm
│       └── formUtils (flattenColumns, getBaseComp, ...)
├── ButtonLine
│   ├── FormDialogButton
│   ├── FormDrawerButton
│   └── useAuthStore (checkPathPermission)
├── BaseTable
│   ├── usePagination hook
│   └── useDictStore (fetchRemoteDict)
└── TableSettingIcon
    └── useTableColumnStore

StreamChatPanel
├── @ant-design/x (useXAgent, useXChat)
├── naturalQuery API
└── useDictStore
```

---

## 附录：各 Store 依赖关系一览

| Store | 持久化 | 主要依赖 | 被依赖组件 |
|-------|--------|----------|------------|
| `useAuthStore` | ✅ auth | `request` | SideMenu, ButtonLine, Layout |
| `usePageStore` | ❌ | - | SideMenu, KeepAlive, PageTabs, Layout |
| `useTableColumnStore` | ✅ table-column-visibility | - | CrudTable, TableSettingIcon |
| `useDictStore` | ❌ | `request` | BaseTable, CustomForm |
| `useAppStore` | ✅ app（推测） | - | 全局（语言、主题、折叠状态） |

---

*文档生成完毕。如有遗漏欢迎补充。*