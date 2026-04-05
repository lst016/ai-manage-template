# V2.0 M2.5 进度

**更新时间：** 2026-04-05 11:30
**状态：** ✅ 完成

---

## M2.5 - 表格高级功能（排序/筛选/导出/行选择）

### 完成内容

#### 1. 后端改动 ✅

**排序支持已存在，无需额外改动**
- `SqlBuilder.buildOrderBy()` - 已实现 ORDER BY 子句构建
- `CrudService.query()` - 已使用 `sqlBuilder.buildOrderBy(request.getOrders())`
- `DynamicTableService.queryData()` - 已支持 `orders` 参数
- `CrudQueryRequest` 和 `DynamicQueryRequest` - 已有 `orders` 字段

#### 2. 前端改动 ✅

**2.1 排序数据格式修复** (`usePagination.ts`)
- 修复 `sortConditions` → `orders` 格式转换
- 前端发送 `{ column, asc }` 格式
- 转换为后端期望的 `{ field, sort }` 格式

**2.2 CrudTable 增强** (`CrudTable/index.tsx`)
新增 Props:
| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enableFilter` | boolean | false | 启用列筛选 |
| `enableSelect` | boolean | false | 启用行选择 |
| `enableExport` | boolean | false | 启用导出 Excel |
| `selectedRowKeys` | string[] | - | 受控选择的行 keys |
| `onSelectionChange` | (keys, rows) => void | - | 选择变化回调 |
| `batchActions` | BatchAction[] | [] | 批量操作按钮 |
| `exportFileName` | string | 'export.xlsx' | 导出文件名 |

新增功能:
- ✅ **列筛选** - 通过 `enableFilter` 启用，表头显示筛选图标
- ✅ **行选择** - 通过 `enableSelect` 启用，支持单选/多选
- ✅ **批量操作** - 通过 `batchActions` 配置批量操作按钮
- ✅ **导出 Excel** - 通过 `enableExport` 启用，使用 xlsx 库

**2.3 依赖安装**
- `xlsx` 已安装 (v0.18.5)

### 使用示例

```tsx
<CrudTable
  requestPath="/api/dynamic/query/list"
  tableColumns={columns}
  enableFilter={true}
  enableSelect={true}
  enableExport={true}
  batchActions={[
    {
      key: 'delete',
      label: '批量删除',
      onClick: (rows, keys) => handleBatchDelete(keys)
    },
    {
      key: 'export',
      label: '导出选中',
      onClick: (rows, keys) => handleExportSelected(rows)
    }
  ]}
  onSelectionChange={(keys, rows) => {
    console.log('Selected:', keys, rows)
  }}
/>
```

### 遗留问题

- 无

### 后续任务

- [ ] 测试列筛选功能
- [ ] 测试行选择功能
- [ ] 测试导出 Excel 功能
- [ ] 测试批量操作功能
