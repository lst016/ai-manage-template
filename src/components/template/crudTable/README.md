# CrudTable

搜索 + 表格 + 按钮区的列表模板，内置列/搜索项显隐设置与持久化。

## CrudTable

**作用**：封装「搜索表单 + 操作按钮 + 表格」的 CRUD 列表页，支持：

- 搜索项、表格列由配置驱动（支持函数动态生成）。
- 表格列与搜索项的显隐由用户勾选控制，并与 **useTableColumnStore** 联动、按 `requestPath` 持久化。
- 传入 `requestPath` 时，从 store 读取当前页的可见列/搜索项，用于过滤传给 SearchForm 和 BaseTable 的 columns。

**与 store 的关系**：仅**读取** `useTableColumnStore.byRequestPath[requestPath]`，得到 `tableKeys` / `searchKeys` 后过滤 `resolvedTableColumnsArray` 和 `resolvedSearchColumnsArray`，不直接调用 `setVisibleTableKeys` / `setVisibleSearchKeys`（由 TableSettingIcon 写入）。

## TableSettingIcon

**作用**：设置图标 + Popover，内有两个 Tab：「搜索」「表格列」，每项一个 Checkbox 控制是否显示该列/该搜索项。显隐**仅由 store 控制**，勾选变化时写入 **useTableColumnStore** 并持久化。

- **Props**：`requestPath`（必填，作为 store key）、`searchColumns`（已解析的搜索列）、`tableColumns`（已解析的表格列）。
- **逻辑**：从 store 读 `useVisibleTableKeys(requestPath)` / `useVisibleSearchKeys(requestPath)` 作为勾选状态；用户切换勾选时调用 `setVisibleTableKeys` / `setVisibleSearchKeys`，并写入当前可见项的完整可序列化快照。

**使用**：由 CrudTable 在 SearchForm 的 `settingIcon` 中渲染；仅当 `showSettingIcon && requestPath` 时渲染，传入 `requestPath`、`searchColumns`、`tableColumns` 即可。

---

## TableSettingIcon 组件分析

### 1. 整体结构

组件分为两层：

- **TableSettingIcon**：对外暴露的壳，渲染一个「设置图标 + 点击后弹出的 Popover」。
- **SettingContent**：Popover 的 `content`，内部是 Tabs（搜索 / 表格列）+ 每项 Checkbox，并负责与 store 或受控 props 的读写。

数据流：父组件传入 `columns`、`tableColumns`（可为数组或函数，组件内只使用数组形态）；显隐状态根据是否传 `requestPath` 从 store 读或从 props 读；用户勾选/取消时，有 `requestPath` 则写 store（并写快照），否则回调 props。

### 2. Props 与 store

- **requestPath**（必填）：作为 store 的 key，显隐仅由此读写。
- **searchColumns** / **tableColumns**：搜索项、表格列列表（通常为已解析的数组）。
- 显隐一律来自 store：`useVisibleTableKeys(requestPath)`、`useVisibleSearchKeys(requestPath)`；勾选变更时调用 `setVisibleTableKeys` / `setVisibleSearchKeys` 并写入完整可序列化快照。

- **columns**、**tableColumns**：搜索项列表、表格列列表。若为函数，父组件通常先解析成数组再传入；组件内 `Array.isArray` 为 false 时按空数组处理，不渲染列表。
- Store 中 key 的语义：`undefined` = 未设置（展示为“全部勾选”）；`[]` = 全部隐藏（展示为“全部未勾选”）；非空数组 = 仅这些 key 勾选。

### 3. 内部逻辑摘要

- **列/搜索项 key**：表格列用 `getTableColumnKey(col, index)`（优先 `col.key` → `col.dataIndex` → `col-${index}`）；搜索项用 `item.field`。
- **可见集合**：`visibleSet` / `searchVisibleSet` = `visibleXXXKeys !== undefined ? visibleXXXKeys : 全部 key`，保证未设置时默认“全选”，`[]` 时“全不选”。
- **toggle**：根据当前集合 + 本次勾选/取消算出 `next`，用当前列表按 `next` 筛出可见项并序列化为快照，连同 `next` 调用 `setVisibleTableKeys` / `setVisibleSearchKeys` 写入 store。

### 4. 导出与依赖

- **导出**：`TableSettingIcon`、`SETTING_TAB_KEYS`、`SettingTabKey`、`getTableColumnKey`（CrudTable 过滤列时复用）。
- **依赖 store**：`useTableColumnStore`、`useVisibleTableKeys`、`useVisibleSearchKeys`、`toStoredTableColumn`、`toStoredSearchColumn`。
