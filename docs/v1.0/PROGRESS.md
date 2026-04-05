# AI Manage Template - v1.0 开发进度

## 📅 更新时间
- **最后更新**: 2026-04-05 10:30

---

## ✅ 已完成任务

### M1.1 前端目录结构 + Layout 框架
- [x] 创建目录结构
  - [x] `layouts/` - AppLayout.tsx, BlankLayout.tsx
  - [x] `pages/home/HomePage.tsx`
  - [x] `pages/wizard/WizardPage.tsx` + steps 子目录
  - [x] `components/wizard/` - WizardContainer.tsx, WizardStep.tsx
  - [x] `components/crud/` - SearchBar.tsx, CrudTable.tsx, DialogForm.tsx
  - [x] `components/layout/` - Sidebar.tsx, Header.tsx
  - [x] `store/wizardStore.ts` - Zustand 状态管理
  - [x] `routes/index.tsx` - 路由配置
- [x] AppLayout 组件（侧边栏 + 内容区）
- [x] BlankLayout 组件（登录页等）
- [x] Sidebar 组件（菜单 + 路由跳转）
- [x] Header 组件
- [x] WizardState 接口定义
- [x] Git commit

### M1.2 后端目录结构 + 配置 API
- [x] 创建目录结构
  - [x] `entity/` - DataSourceConfig.java, PageConfig.java, TableConfig.java
  - [x] `dto/` - DataSourceDTO.java, PageConfigDTO.java, TableDTO.java, ColumnDTO.java
  - [x] `controller/ConfigController.java`
  - [x] `service/ConfigService.java, DataSourceService.java`
- [x] SQL 初始化脚本 `backend/sql/v1.0-config.sql`
  - [x] `page_config` 表
  - [x] `datasource_config` 表
  - [x] `table_config` 表
  - [x] 默认数据源初始化
- [x] Entity 类实现（JPA 注解）
- [x] DTO 类实现
- [x] ConfigService（数据源/页面 CRUD）
- [x] DataSourceService（动态数据源/表/列信息）
- [x] ConfigController REST API
  - [x] `GET /api/config/datasources` - 获取所有数据源
  - [x] `POST /api/config/datasource` - 创建数据源
  - [x] `GET /api/config/datasource/{id}` - 获取单个数据源
  - [x] `PUT /api/config/datasource/{id}` - 更新数据源
  - [x] `DELETE /api/config/datasource/{id}` - 删除数据源
  - [x] `POST /api/config/datasource/test` - 测试连接
  - [x] `GET /api/config/tables/{dsId}` - 获取表列表
  - [x] `GET /api/config/columns/{dsId}/{tableName}` - 获取列信息
  - [x] `GET /api/config/pages` - 获取所有页面配置
  - [x] `GET /api/config/page/{pageKey}` - 获取单个页面配置
  - [x] `POST /api/config/page` - 创建页面配置
  - [x] `PUT /api/config/page/{pageKey}` - 更新页面配置
  - [x] `DELETE /api/config/page/{pageKey}` - 删除页面配置
- [x] 添加 `spring-boot-starter-data-jpa` 和 `commons-dbcp2` 依赖
- [x] 执行 SQL 脚本并验证
- [x] API 测试验证通过

---

### M1.5 通用 CRUD API
- [x] 创建 CRUD 目录结构 (controller/service/dto/util)
- [x] DTO 类实现
  - [x] CrudQueryRequest (支持 conditions, orders, page, pageSize)
  - [x] CrudQueryResponse (records, total, page, pageSize)
  - [x] CrudCreateRequest, CrudUpdateRequest, CrudDeleteRequest
- [x] SqlBuilder 工具类
  - [x] 支持操作符: eq, ne, gt, lt, gte, lte, like, between, in
  - [x] 特殊处理: dateRange (日期范围查询)
- [x] CrudService (基于 JdbcTemplate 动态 SQL)
- [x] CrudController REST API
  - [x] `POST /api/crud/query` - 通用查询 (分页+排序)
  - [x] `POST /api/crud/create` - 通用新增 (返回自增ID)
  - [x] `POST /api/crud/update` - 通用更新
  - [x] `POST /api/crud/delete` - 通用删除
- [x] 测试 SQL 脚本 `backend/sql/v1.0-crud-test.sql`
- [x] Git commit

---

## 🚧 进行中任务

暂无

---

## 📋 待办任务

### M1.2 向导步骤组件开发
- [ ] Step1DataSource - 数据源选择组件
- [ ] Step2TableSelect - 表选择组件
- [ ] Step3ColumnConfig - 列配置组件
- [ ] Step4FeatureConfig - 功能配置组件

### M1.3 API 层开发
- [ ] `/api/menu` 菜单接口
- [ ] `/api/datasource` 数据源接口
- [ ] `/api/tables` 表列表接口
- [ ] `/api/columns` 列信息接口

### M1.4 状态管理完善
- [ ] WizardStore 与 API 集成
- [ ] 持久化状态管理

---

## 📊 统计

| 模块 | 完成 | 总计 | 进度 |
|------|------|------|------|
| 前端目录结构 | 1 | 1 | 100% |
| **后端目录结构** | **1** | **1** | **100%** |
| **配置 API** | **12** | **12** | **100%** |
| **通用 CRUD API** | **8** | **8** | **100%** |
| 向导步骤组件 | 0 | 4 | 0% |
| 状态管理 | 0 | 2 | 0% |

---

## 📝 备注

1. 使用 Ant Design Layout 组件
2. 侧边栏菜单从 `/api/menu` 获取（待实现）
3. 向导状态使用 Zustand 管理
4. 保持与现有组件风格一致
5. 后端使用 Spring Boot 3.2.4 + Spring Data JPA
6. 动态数据源使用 DBCP2 连接池
7. 默认数据源连接 aimanage 自身 MySQL (localhost:3307)
8. API 运行端口: 8081
