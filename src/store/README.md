# Store

## useTableColumnStore

**作用**：按表格的 `requestPath` 持久化「搜索项 / 表格列」的显隐与完整配置，用于列表页的列设置、后续排序与拖拽顺序等扩展。

- **持久化**：Zustand `persist`，存到 localStorage，key 为 `table-column-visibility`。
- **按路径隔离**：`byRequestPath[requestPath]` 为当前表格的配置，不同列表互不干扰。

### 数据结构

- **VisibilityEntry**（每个 requestPath 一条）：
  - `tableKeys`：当前可见的表格列 key 列表（顺序即展示顺序）。
  - `searchKeys`：当前可见的搜索项 field 列表。
  - `tableColumns`：可见表格列的可序列化快照（含 title、width、sortOrder 等，便于后续排序/拖拽）。
  - `searchColumns`：可见搜索项的可序列化快照。

### 使用方式

- **写入**：`setVisibleTableKeys(requestPath, keys, columnsSnapshot?)`、`setVisibleSearchKeys(requestPath, keys, columnsSnapshot?)`（快照可选，用于存完整列信息）。
- **读取**：`useVisibleTableKeys(requestPath)`、`useVisibleSearchKeys(requestPath)`，或直接 `useTableColumnStore(s => s.byRequestPath[requestPath])`。
- **序列化**：`toStoredTableColumn(col)`、`toStoredSearchColumn(col)` 将列/搜索项转为可持久化对象（去掉函数等不可序列化字段）。

### 使用方

- **TableSettingIcon**：在传入 `requestPath` 时从 store 读写显隐，并在勾选变化时写入快照。
- **CrudTable**：从 store 读取当前 `requestPath` 的 `tableKeys` / `searchKeys`，用于过滤表格列和搜索表单项。
