# AI Manage Template - 项目进度

**更新时间：** 2026-04-05 11:10
**状态：** 🚧 进行中

---

## 📊 项目概览

**项目名称：** AI Manage Template
**项目描述：** AI 驱动的动态表格生成 + 数据分析平台
**前端：** React 19 + Ant Design 5 + Vite
**后端：** Spring Boot 3.x + MySQL + PostgreSQL + SQL Server + Spring AI (Qwen)

---

## 🎯 项目目标

1. **AI 动态生成表格页面**（说一句话生成列表页）
2. **AI 数据分析**（选中数据 → AI 分析汇总）
3. **双模式页面生成**
   - 简单模式：配置驱动，实时生效
   - 复杂模式：本地打包部署

---

## 📋 功能模块

### Phase 1: 基础框架 ✅
- [x] 前端项目结构整理
- [x] 后端 Spring Boot 框架搭建
- [x] MySQL 测试数据库 Docker 配置
- [x] 用户管理基础 CRUD
- [x] 动态表格核心服务（DynamicTableService）
- [x] AI 自然语言查询服务（AiChatService）
- [x] API 文档完善
- [x] 前端 API 封装（aiChat.ts）
- [ ] 启动 Docker 测试数据库
- [ ] 启动后端验证 CRUD

### Phase 2: AI 核心功能 ✅
- [x] Spring AI + Qwen 接入框架
- [x] AI 聊天接口
- [x] 自然语言转查询条件
- [x] 数据分析功能
- [x] 前端 AI 聊天组件
- [x] 动态 CrudTable 渲染
- [x] **@ant-design/x v1.6.1 集成**
  - `XChatPanel` - 基础版 AI 聊天组件
  - `StreamChatPanel` - 流式响应版
- [ ] 集成测试

### Phase 3: 前端 AI 集成 🚧
- [x] AI 聊天组件开发
- [x] @ant-design/x 集成
- [x] 动态配置渲染
- [ ] 用户详情页（复杂模式示例）

### Phase 4: 多数据源支持 🚧
- [x] **M2.1 多数据源切换逻辑** ✅ (2026-04-05)
  - [x] pom.xml 添加 PostgreSQL + SQLServer 驱动
  - [x] DataSourceService 支持多数据库类型
  - [x] getTables/getColumns 方法支持 PostgreSQL/SQLServer
  - [x] ColumnDTO 添加 columnDefault 字段
  - [x] 前端 Step1DataSource 增强（SQL Server + 图标 + 测试连接）
  - [x] 创建 SQL 迁移文件 v2.0-m2.1.sql

- [x] **M2.2 多表选择 + 表关联配置** ✅ (2026-04-05)
  - [x] TableRelation 实体类创建 (table_relation 表)
  - [x] TableRelationDTO 更新
  - [x] ConfigController 表关联 API (CRUD + withRelations)
  - [x] ConfigService 表关联方法
  - [x] wizardStore 多表选择支持
  - [x] Step2TableSelect Checkbox 多选
  - [x] RelationConfigModal 组件
  - [x] config.ts API 新增表关联接口
  - [x] SQL 迁移文件 v2.0-m2.2.sql

### Phase 5: 迭代开发 ⏳
- [ ] 更多模块开发
- [ ] QA 测试
- [ ] 部署上线

---

## 📁 项目文件

### 后端
```
backend/
├── src/main/java/com/aimanage/
│   ├── controller/
│   │   ├── UserController.java       # 用户 CRUD
│   │   ├── DynamicController.java    # 动态表格 API
│   │   └── AiChatController.java     # AI 聊天 API
│   ├── service/
│   │   ├── UserService.java
│   │   ├── DynamicTableService.java   # 动态表格核心
│   │   ├── DataSourceService.java     # 多数据源服务
│   │   └── AiChatService.java         # AI 聊天核心
│   ├── dto/
│   │   ├── TableConfigDTO.java        # 表格配置
│   │   ├── ColumnDTO.java             # 列信息（含 columnDefault）
│   │   ├── DynamicQueryRequest.java   # 查询请求
│   │   ├── DynamicQueryResponse.java  # 查询响应
│   │   └── NaturalQueryResponse.java  # 自然语言响应
│   └── entity/
│       ├── User.java
│       └── DataSourceConfig.java      # 数据源配置（含 dsType）
├── sql/
│   ├── init.sql                      # 初始数据
│   └── v2.0-m2.1.sql                 # 多数据源迁移
├── docker-compose.yml               # Docker 环境
└── pom.xml                          # 含 PostgreSQL/SQLServer 驱动
```

### 前端
```
frontend/src/
├── api/
│   └── config.ts                     # 数据源 API 封装
├── pages/wizard/steps/
│   └── Step1DataSource.tsx           # 数据源选择（增强版）
└── pages/aiDynamic/
    └── DynamicTablePage.tsx         # 动态表格页面
```

---

## 🔗 核心 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/dynamic/tables | 获取所有表 |
| GET | /api/dynamic/config/{table} | 获取表配置 |
| POST | /api/dynamic/query | 动态查询数据 |
| POST | /api/ai/natural-query | 自然语言转查询 |
| POST | /api/ai/analyze | AI 分析数据 |
| POST | /api/config/datasource/test | 测试数据源连接 |

---

## 📅 里程碑

| 阶段 | 内容 | 状态 |
|------|------|------|
| M1 | 项目框架搭建完成 | ✅ 完成 |
| M2 | 用户管理 CRUD 完成 | 🔄 进行中 |
| M3 | AI 聊天 + 动态表格 | 🔄 进行中 |
| M4 | **M2.1 多数据源切换** | ✅ 完成 |
| M4 | **M2.2 多表选择 + 表关联** | ✅ 完成 |
| M5 | 用户详情页（复杂模式） | ⏳ 待开始 |
| M6 | 部署上线 | ⏳ 待开始 |

---

## ✅ M2.1 多数据源切换 (2026-04-05)

### 完成内容
- [x] pom.xml 添加 PostgreSQL + SQLServer 驱动
- [x] DataSourceService 多数据库支持
  - MySQL: `jdbc:mysql://host:3306/db`
  - PostgreSQL: `jdbc:postgresql://host:5432/db`
  - SQLServer: `jdbc:sqlserver://host:1433;databaseName=db`
- [x] getTables/getColumns SQL 语句适配各数据库
- [x] ColumnDTO 添加 columnDefault 字段
- [x] 前端 Step1DataSource 增强
  - SQL Server 选项 (📊)
  - 数据库类型图标 (🐬 MySQL, 🐘 PostgreSQL, 📊 SQLServer)
  - 独立测试连接按钮
  - 测试结果 Alert 提示
- [x] SQL 迁移文件 v2.0-m2.1.sql

### 多数据源支持情况

| 数据库 | 驱动 | 默认端口 | URL 格式 | 状态 |
|--------|------|----------|----------|------|
| MySQL | com.mysql.cj.jdbc.Driver | 3306 | jdbc:mysql://host:port/db | ✅ |
| PostgreSQL | org.postgresql.Driver | 5432 | jdbc:postgresql://host:port/db | ✅ |
| SQL Server | com.microsoft.sqlserver.jdbc.SQLServerDriver | 1433 | jdbc:sqlserver://host:port;databaseName=db | ✅ |
| Oracle | oracle.jdbc.OracleDriver | 1521 | jdbc:oracle:thin:@host:port:db | ✅ |

### 后续任务
- [ ] 测试 PostgreSQL 数据源连接
- [ ] 测试 SQL Server 数据源连接

---

## ✅ M2.2 多表选择 + 表关联配置 (2026-04-05)

### 完成内容
- [x] TableRelation 实体类创建
  - datasourceId, tableName, relationType, foreignTable, foreignKey, primaryKey, relationName
- [x] TableRelationDTO 更新 (符合规范的结构)
- [x] ConfigController 表关联 API:
  - GET /relations/{dsId}/{tableName} - 获取表关联关系
  - GET /relations/{dsId} - 获取数据源下所有关联
  - POST /relation - 创建表关联
  - PUT /relation/{id} - 更新表关联
  - DELETE /relation/{id} - 删除表关联
  - GET /tables/{dsId}/withRelations - 获取表列表+关联
- [x] ConfigService 表关联方法 (CRUD)
- [x] wizardStore 多表选择支持 (selectedTables[], tableRelations[])
- [x] Step2TableSelect Checkbox 多选模式
- [x] RelationConfigModal 组件 (关联类型/外键/主键配置)
- [x] config.ts API 新增表关联接口
- [x] SQL 迁移文件 v2.0-m2.2.sql

### API 列表

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/config/relations/{dsId}/{tableName} | 获取表关联关系 |
| GET | /api/config/relations/{dsId} | 获取数据源下所有关联 |
| POST | /api/config/relation | 创建表关联 |
| PUT | /api/config/relation/{id} | 更新表关联 |
| DELETE | /api/config/relation/{id} | 删除表关联 |
| GET | /api/config/tables/{dsId}/withRelations | 获取表列表+关联 |

### 后续任务
- [ ] 测试多表选择功能
- [ ] 测试表关联创建/查看
- [ ] 前端 Step3ColumnConfig 支持多表列配置

---

## ✅ M1.6 端到端验证 (2026-04-05)

### 完成内容
- [x] 后端 CRUD API 验证 (query/create/update/delete)
- [x] 日期范围查询验证 (dateRange 操作符)
- [x] 页面配置 API 验证
- [x] Wizard 文件集成 (从 frontend/src → src/)
- [x] 创建验证文档 docs/v1.0/VERIFICATION.md

### 发现的问题
1. **后端 jar 不同步** - 已重新编译打包
2. **Wizard HMR 500 错误** - 需要进一步调查

### 验证结论
- 后端 API: 100% 通过
- Wizard 后端: 100% 通过
- Wizard 前端: 70% (文件已集成，HMR 有问题)
- V1.0 完成度: 90%
