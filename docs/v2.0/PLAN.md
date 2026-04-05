# V2.0 实施计划

**创建时间：** 2026-04-05  
**目标：** 多数据源 + 多表关联 + 高级搜索 + 完整配置

---

## 里程碑清单

| 里程碑 | 内容 | 状态 |
|---------|------|------|
| M2.1 | 多数据源切换逻辑 | ⏳ |
| M2.2 | 多表选择 + 表关联配置 | ⏳ |
| M2.3 | SearchBar 多字段搜索 | ⏳ |
| M2.4 | 列配置完整化（拖拽排序、显隐） | ⏳ |
| M2.5 | 表格高级功能（排序/筛选/导出） | ⏳ |
| M2.6 | 表单完整校验 + 动态字段 | ⏳ |
| M2.7 | 批量操作 + 软删除 + 乐观锁 | ⏳ |
| M2.8 | 配置管理 API（版本历史 + 导入导出） | ⏳ |
| M2.9 | 端到端验证 | ⏳ |

---

## M2.1 - 多数据源切换逻辑

### 后端改动

1. **DataSourceConfig 扩展**
   - 支持 MySQL / PostgreSQL / SQL Server
   - 增加 `dsType` 字段区分
   - 连接池动态创建

2. **动态数据源实现**
   - 根据 dsId 动态获取连接信息
   - 切换数据源时使用对应连接
   - 考虑使用 ThreadLocal 或请求上下文传递数据源

3. **API 扩展**
   - `POST /api/config/datasource/test` - 测试连接
   - 返回连接是否成功、错误信息

### 前端改动

1. **Step1DataSource 增强**
   - 显示数据源类型图标
   - 测试连接按钮 + loading + 结果反馈
   - 支持编辑已有数据源

---

## M2.2 - 多表选择 + 表关联配置

### 后端改动

1. **表关系配置表**
```sql
CREATE TABLE IF NOT EXISTS table_relation (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  datasource_id BIGINT,
  table_name VARCHAR(100),
  relation_type VARCHAR(20),  -- many2one/one2many/many2many
  foreign_table VARCHAR(100),
  foreign_key VARCHAR(100),
  primary_key VARCHAR(100),
  relation_name VARCHAR(100),  -- 关系名称，如 "订单-用户"
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

2. **API**
   - `GET /api/config/relations/{dsId}/{tableName}` - 获取表关联关系
   - `POST /api/config/relation` - 创建表关联
   - `GET /api/config/tables/{dsId}/withRelations` - 获取表列表+关系

### 前端改动

1. **Step2 增强**
   - 支持多表选择（Checkbox）
   - 选择后显示表间关系
   - 弹窗配置表关联

2. **关联配置弹窗**
   - 选择关联类型
   - 选择关联表
   - 配置外键/主键映射

---

## M2.3 - SearchBar 多字段搜索

### 前端改动

1. **SearchBar 增强**
   - 支持多个字段组合搜索
   - 每个字段可配置：类型、占位符、默认值
   - 支持 `and` / `or` 条件组合

2. **高级搜索面板**
   - 展开/收起更多搜索条件
   - 搜索条件分组

---

## M2.4 - 列配置完整化

### 前端改动

1. **Step3ColumnConfig 增强**
   - 拖拽排序（使用 `@dnd-kit` 或 `react-beautiful-dnd`）
   - 列显隐控制
   - 列宽配置
   - 固定列配置（左固定/右固定）

2. **列类型识别增强**
   - 识别图片字段
   - 识别枚举字段（status、deleted 等）
   - 自动生成 select options

---

## M2.5 - 表格高级功能

### 前端改动

1. **CrudTable 增强**
   - 列排序（点击表头排序）
   - 列筛选（下拉筛选）
   - 行选择（checkbox）
   - 导出 Excel（使用 `xlsx` 库）

2. **列筛选 UI**
   - 表头显示筛选图标
   - 点击弹出筛选面板

### 后端改动

1. **排序支持**
   - `GET /api/crud/query` 增加 `orders` 参数

2. **筛选支持**
   - `GET /api/crud/query` 增加 `filters` 参数

---

## M2.6 - 表单完整校验 + 动态字段

### 前端改动

1. **DialogForm 增强**
   - 支持 `required` 必填校验
   - 支持 `pattern` 正则校验
   - 支持 `min`/`max` 范围校验
   - 支持 `validator` 自定义校验函数

2. **动态字段**
   - 根据字段值动态显示/隐藏其他字段
   - 级联下拉

---

## M2.7 - 批量操作 + 软删除 + 乐观锁

### 后端改动

1. **批量删除 API**
   - `POST /api/crud/batch-delete`
   - 传入 id 数组

2. **软删除支持**
   - 表配置增加 `softDeleteField` 字段
   - 删除时更新字段值，不真正删除

3. **乐观锁支持**
   - 表配置增加 `versionField` 字段
   - 更新时检查 version

### 前端改动

1. **批量操作 UI**
   - 表格选中行后显示批量操作栏
   - 批量删除确认弹窗

---

## M2.8 - 配置管理 API

### 后端改动

1. **版本历史**
   - `page_config` 表增加 `history` JSON 字段
   - `GET /api/config/page/{pageKey}/history` - 获取版本历史
   - `POST /api/config/page/{pageKey}/rollback/{version}` - 回滚

2. **导入导出**
   - `GET /api/config/page/{pageKey}/export` - 导出 JSON
   - `POST /api/config/page/import` - 导入 JSON

---

## M2.9 - 端到端验证

1. 多数据源切换测试
2. 多表选择 + 表关联测试
3. 完整 CRUD 操作测试
4. 高级搜索/排序/筛选测试
5. 批量操作测试
6. 配置导入导出测试

---

## 派发任务顺序

```
M2.1 (多数据源) → M2.2 (多表关联) → M2.3 (高级搜索)
                                          ↓
M2.4 (列配置) ← M2.5 (表格功能) ← M2.6 (表单校验)
                                          ↓
                    M2.7 (批量操作) → M2.8 (配置管理)
                                          ↓
                                    M2.9 (端到端)
```
