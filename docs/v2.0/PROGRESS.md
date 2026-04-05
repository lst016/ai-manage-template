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
| **M2.4** | **列配置完整化（拖拽排序、显隐）** | **✅ 完成** |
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

---

## M2.4 完成详情

### 1. ColumnConfig 类型扩展

#### 1.1 wizardStore.ts 改动

- ✅ 添加 `order` 字段 - 支持排序顺序
- ✅ 添加 `width` 字段 - 支持列宽配置
- ✅ 添加 `fixed` 字段 - 支持固定列（left/right/false）
- ✅ 添加 `options` 字段增强 - 支持 color 属性
- ✅ 添加高级选项：`sortable`、`filterable`、`ellipsis`
- ✅ 新增类型：`image`、`enum`

#### 1.2 api/config.ts 改动

- ✅ 同步 ColumnConfig 类型定义

### 2. Step3ColumnConfig 组件增强

#### 2.1 拖拽排序

- ✅ 集成 `@dnd-kit/sortable` 实现行拖拽排序
- ✅ `SortableColumnRow` 组件封装拖拽逻辑
- ✅ 拖拽手柄（⋮⋮）控制列顺序
- ✅ 主键列（PRI）不可拖拽

#### 2.2 枚举类型自动识别

- ✅ `inferEnumOptions()` 函数 - 自动识别枚举选项：
  - `status` 类字段 → `{ 正常: 1(green), 禁用: 0(red) }`
  - `deleted` 类字段 → `{ 未删: 0(green), 已删: 1(red) }`
  - `gender` 类字段 → `{ 男: 1, 女: 0 }`
  - `type` 类字段 → `{ 启用: 1(green), 禁用: 0(red) }`

#### 2.3 列类型自动识别

- ✅ `inferColumnType()` 函数 - 自动推断表单组件类型：
  - 图片字段（avatar/photo/image）→ `image`
  - 枚举字段（status/deleted/gender/type）→ `enum`
  - 文本类型 → `input`
  - 日期时间 → `dateRange`
  - 数字类型 → `number`

#### 2.4 列显隐控制

- ✅ 表格显示/隐藏复选框
- ✅ 主键列默认不可取消

#### 2.5 列宽配置

- ✅ InputNumber 输入列宽（50-500px）
- ✅ 支持 auto（留空）

#### 2.6 固定列配置

- ✅ Select 选择固定位置（不固定/左固定/右固定）

#### 2.7 枚举选项展示

- ✅ Tag 展示枚举选项及颜色

### 3. 变更文件清单

| 文件 | 变更类型 |
|------|----------|
| `frontend/src/store/wizardStore.ts` | 修改 |
| `frontend/src/api/config.ts` | 修改 |
| `frontend/src/pages/wizard/steps/Step3ColumnConfig.tsx` | 修改 |
| `docs/v2.0/PROGRESS.md` | 修改 |

---

## 下一步任务

- M2.5 - 表格高级功能（排序/筛选/导出）
- 或根据依赖关系继续其他里程碑

---

## Git 提交记录

```
commit xxxxx
M2.4: 列配置完整化 - 拖拽排序、枚举识别、列宽/固定列配置
```
