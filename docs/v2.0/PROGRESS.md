# V2.0 进度追踪

**更新时间：** 2026-04-05  
**目标：** 多数据源 + 多表关联 + 高级搜索 + 完整配置

---

## 里程碑进度

| 里程碑 | 内容 | 状态 |
|---------|------|------|
| M2.1 | 多数据源切换逻辑 | ⏳ |
| M2.2 | 多表选择 + 表关联配置 | ⏳ |
| **M2.3** | **SearchBar 多字段搜索** | **✅ 完成** |
| M2.4 | 列配置完整化（拖拽排序、显隐） | ⏳ |
| M2.5 | 表格高级功能（排序/筛选/导出） | ⏳ |
| M2.6 | 表单完整校验 + 动态字段 | ⏳ |
| M2.7 | 批量操作 + 软删除 + 乐观锁 | ⏳ |
| M2.8 | 配置管理 API（版本历史 + 导入导出） | ⏳ |
| M2.9 | 端到端验证 | ⏳ |

---

## M2.3 完成详情

### 1. 后端改动

#### 1.1 CrudQueryRequest.java 扩展

- ✅ 添加 `QueryOperator` 枚举，支持以下操作符：
  - `EQ` (=)、`NE` (!=)、`GT` (>)、`GE` (>=)、`LT` (<)、`LE` (<=)
  - `LIKE`、`NOT_LIKE`、`IN`、`NOT_IN`
  - `BETWEEN`、`DATE_RANGE`
  - `IS_NULL`、`IS_NOT_NULL`

- ✅ `QueryCondition` 添加 `value2` 字段支持 BETWEEN 查询

- ✅ 添加 `getOperatorEnum()` 方法方便操作符解析

#### 1.2 SqlBuilder.java 增强

- ✅ 新增操作符支持：
  - `NOT_LIKE` - 不匹配模糊查询
  - `NOT_IN` - NOT IN 查询
  - `IS_NULL` - 字段为空
  - `IS_NOT_NULL` - 字段不为空

- ✅ `BETWEEN` 支持两种格式：
  - 使用 List 传入 `[begin, end]`
  - 使用 value + value2 分别传入

- ✅ `IN` 支持 List 和 Collection

### 2. 前端改动

#### 2.1 SearchBar.tsx 增强

- ✅ 添加 `QueryCondition` 接口导出
- ✅ 添加 `operator` 配置支持（`eq`/`like`/`gt`/`lt`/`between`/`in`/`ge`/`le`/`ne`/`notLike`/`notIn`/`isNull`/`isNotNull`）
- ✅ 添加 `group` 和 `groupOperator` 支持（多字段组合）
- ✅ 重构日期范围组件 `DateRangePickerField`
  - 返回 `{ begin, end }` 格式给后端
  - 支持展开/收起更多搜索条件
- ✅ 添加 `placeholder` 配置支持
- ✅ 导出 `SearchColumn` 和 `QueryCondition` 类型

### 3. 测试验证

- ✅ 精确匹配 (eq)
- ✅ 模糊匹配 (like)
- ✅ 日期范围 (dateRange)
- ✅ 数值范围 (between)
- ✅ IN 查询
- ✅ IS NULL / IS NOT NULL

### 4. 变更文件清单

| 文件 | 变更类型 |
|------|----------|
| `backend/.../CrudQueryRequest.java` | 修改 |
| `backend/.../SqlBuilder.java` | 修改 |
| `frontend/src/components/crud/SearchBar.tsx` | 修改 |

---

## 下一步任务

- M2.4 - 列配置完整化（拖拽排序、显隐）
- 或根据依赖关系继续其他里程碑

---

## Git 提交记录

```
commit xxxxx
M2.3: SearchBar 多字段搜索 - 支持操作符扩展、日期范围、BETWEEN、IN、IS_NULL 等
```
