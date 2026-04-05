# V1.0 MVP 实施计划

**创建时间：** 2026-04-05  
**目标：** 单数据源+单表 CRUD 完整闭环

---

## 里程碑清单

| 里程碑 | 内容 | 状态 |
|---------|------|------|
| M1.1 | 项目目录结构 + Layout 框架 | ⏳ |
| M1.2 | 配置数据库表 + 基础 API | ⏳ |
| M1.3 | Wizard 四步骤界面 | ⏳ |
| M1.4 | SearchBar + CrudTable + Dialog | ⏳ |
| M1.5 | 后端 CRUD API + 联调 | ⏳ |
| M1.6 | 端到端验证 | ⏳ |

---

## M1.1 - 项目目录结构 + Layout 框架

### 前端

```
frontend/src/
├── layouts/
│   └── AppLayout.tsx       # 主布局（侧边栏 + 内容区）
├── pages/
│   └── wizard/
│       ├── WizardPage.tsx  # 向导主页面
│       └── steps/
│           ├── Step1DataSource.tsx   # 数据源配置
│           ├── Step2TableSelect.tsx   # 表选择
│           ├── Step3ColumnConfig.tsx  # 列配置
│           └── Step4FeatureConfig.tsx  # 功能配置
├── components/
│   ├── wizard/
│   │   ├── WizardContainer.tsx
│   │   └── WizardStep.tsx
│   └── crud/
│       ├── SearchBar.tsx
│       ├── CrudTable.tsx
│       └── DialogForm.tsx
└── store/
    └── wizardStore.ts      # 向导状态管理
```

### 后端

```
backend/src/main/java/com/aimanage/
├── config/
│   ├── PageConfig.java     # 页面配置实体
│   ├── DataSourceConfig.java
│   └── TableConfig.java
├── controller/
│   └── ConfigController.java
└── service/
    └── ConfigService.java
```

### SQL

```sql
-- 页面配置表
CREATE TABLE page_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  page_key VARCHAR(50) NOT NULL UNIQUE,
  page_name VARCHAR(100),
  config JSON,
  version INT DEFAULT 1,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 数据源配置表
CREATE TABLE datasource_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ds_key VARCHAR(50) NOT NULL UNIQUE,
  ds_type VARCHAR(20),
  connection_info JSON,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## M1.2 - 配置数据库表 + 基础 API

### API 列表

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/config/datasources | 获取数据源列表 |
| POST | /api/config/datasource | 创建数据源 |
| GET | /api/config/datasource/{id} | 获取单个数据源 |
| PUT | /api/config/datasource/{id} | 更新数据源 |
| DELETE | /api/config/datasource/{id} | 删除数据源 |
| GET | /api/config/tables/{dsId} | 获取数据源下的表列表 |
| GET | /api/config/page/{pageKey} | 获取页面配置 |
| POST | /api/config/page | 创建页面配置 |
| PUT | /api/config/page/{pageKey} | 更新页面配置 |

---

## M1.3 - Wizard 四步骤界面

### Step 1 - 数据源配置
- 选择已有数据源 / 新建数据源
- 表单：数据源名称、类型、连接信息
- 测试连接按钮

### Step 2 - 表选择
- 从数据源读取表列表
- 单选（V1.0 只支持单表）
- 显示表注释

### Step 3 - 列配置
- 读取表的列信息（SHOW FULL COLUMNS）
- 分组：搜索栏 / 表格列 / 表单字段
- 每列可勾选显示/隐藏，可选类型

### Step 4 - 功能配置
- 勾选：新增 / 编辑 / 删除
- 布局设置：搜索栏布局

### 向导状态

```typescript
interface WizardState {
  step: 1 | 2 | 3 | 4 | 'complete'
  datasource: DataSourceConfig | null
  selectedTable: string | null
  columnConfig: ColumnMapping
  featureConfig: FeatureConfig
}
```

---

## M1.4 - SearchBar + CrudTable + Dialog 组件

### SearchBar
- 根据配置渲染表单项
- 支持类型：input / select / date / dateRange / number
- 查询/重置按钮

### CrudTable
- 根据配置渲染表格列
- 分页支持
- 操作列：编辑/删除

### DialogForm
- 新增/编辑弹窗
- 根据表单配置渲染表单项
- 提交后刷新表格

---

## M1.5 - 后端 CRUD API + 联调

### API 列表

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/crud/query | 通用查询 |
| POST | /api/crud/create | 通用新增 |
| POST | /api/crud/update | 通用更新 |
| POST | /api/crud/delete | 通用删除 |

### 请求格式

```typescript
// 查询
{ table, columns?, conditions?, orders?, page?, pageSize? }

// 新增
{ table, data: {...} }

// 更新
{ table, id, data: {...} }

// 删除
{ table, id }
```

---

## M1.6 - 端到端验证

1. 启动所有服务
2. 执行 Wizard 配置一个页面
3. 验证 CRUD 操作
4. 记录问题

---

## 派发任务

| 任务 | 执行者 | 依赖 |
|------|--------|------|
| M1.1 前端目录结构 | subagent | - |
| M1.1 后端目录结构 | subagent | - |
| M1.2 后端配置 API | subagent | M1.1 |
| M1.3 Wizard 界面 | subagent | M1.1, M1.2 |
| M1.4 CRUD 组件 | subagent | M1.1 |
| M1.5 后端 CRUD API | subagent | M1.1 |
| M1.6 端到端验证 | 手动 | 以上全部 |

---

## 执行顺序

```
1. M1.1 (前端目录) + M1.1 (后端目录) → 并行
2. M1.2 (后端配置 API) → 依赖 M1.1 后端
3. M1.5 (后端 CRUD API) → 依赖 M1.1 后端
4. M1.3 (Wizard 界面) → 依赖 M1.1 前端, M1.2
5. M1.4 (CRUD 组件) → 依赖 M1.1 前端, M1.5
6. M1.6 (端到端验证) → 依赖以上全部
```
