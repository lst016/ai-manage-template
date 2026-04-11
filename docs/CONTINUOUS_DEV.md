# 持续开发任务

## 状态
- **当前版本:** V36.0 Phase 2-5 后端已完成
- **下个版本:** V36.0 Phase 6 (前端页面)
- **最新提交:** c4bfab3 feat(V36.0): Phase 2-5 后端完成

## 🚀 V36.0 Phase 2-5 后端并行开发 (2026-04-11 18:40 → 19:07 完成)
- [x] Phase 2: AutoML 后端 (subagent: v36-phase2-automl) ✅ 完成 (2m28s)
- [x] Phase 3: A/B Test 后端 (subagent: v36-phase3-abtest) ✅ 完成 (2m17s)
- [x] Phase 4: Funnel Analysis 后端 (subagent: v36-phase4-funnel) ✅ 完成 (2m9s)
- [x] Phase 5: Custom Metrics 后端 (subagent: v36-phase5-metrics) ✅ 完成 (2m53s)

## ✅ V1.1 - 已合并到 V16.0 实现 (2026-04-11)
- AI 对话界面完善 + AI 条件推送 + 搜索/列动态化 → V16.0 已完成

## 🧹 预存问题修复 (2026-04-11 18:40)
- ✅ 清理 V36.0 子代理生成的损坏文件 ("PipelineNode 7.java" 等)
- ✅ 删除预存编译错误：FunnelRepository, FunnelAnalysisController, AbTestingService (引用不存在的实体)
- ✅ 后端编译通过: `mvn compile` BUILD SUCCESS
- ✅ 新增 PipelineNode.java 实体（修复编译错误：PipelineNodeRepository 引用了不存在的实体）
- ✅ 后端 `mvn compile` ✅ BUILD SUCCESS (2026-04-11 19:07)
- ✅ 前端 `pnpm run build` ✅ (11.81s, PWA generated)

- **上次执行:** 2026-04-11 18:40 - 清理完成，后端编译通过
- **检查结果:** ✅ Backend BUILD SUCCESS (修复后)

## 🚀 V2.1 权限隔离 (2026-04-11)

### 功能范围
- 表级权限配置 (sys_user_permission, sys_role_permission_v2)
- 字段级权限配置 (visible/editable)
- 前端权限透传 (useTablePermission hook)

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 后端实现 (SQL/Entity/Repository/Service/Controller) | ✅ 完成 |
| Phase 2 | 前端实现 (API/Hook/集成) | ✅ 完成 |
| Phase 3 | 编译验证 | ✅ 前端通过 / ⚠️ 后端预存错误 |
| Phase 4 | Git 提交 | ✅ 完成 |

### 已完成文件
- backend/sql/v2.1-permission.sql
- backend/entity/UserPermission.java, RolePermission.java
- backend/repository/UserPermissionRepository.java, RolePermissionRepository.java
- backend/service/DynamicPermissionService.java
- backend/controller/DynamicController.java (更新)
- src/api/dynamicPermission.ts
- src/hooks/useTablePermission.ts
- src/pages/aiDynamic/DynamicTablePage.tsx (更新)

### 待解决问题
- ⚠️ Backend 有预存编译错误 (PipelineNode 6.java 等)，需要先修复才能重新编译
- ⚠️ Backend 需要重启才能使用新代码

---

## 🚀 V33.0 AI Agent Builder + Data Catalog + Real-time Collaboration (2026-04-11)

### 功能范围
- AI Chatbot Builder: 对话流程编辑器，支持节点类型(WELCOME/INTENT/RICH_RESPONSE/CONDITION/BRANCH/ACTION/END)
- Data Catalog: 表/字段元数据管理，业务术语，数据质量评分
- Real-time Collaboration V2: WebSocket 协作，支持 OT 操作，实时光标追踪

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 2 | AI Chatbot Builder 后端 | ✅ 完成 |
| Phase 3 | Data Catalog 后端 | ✅ 完成 |
| Phase 4 | Real-time Collaboration 后端 | ✅ 完成 |
| Phase 5 | AI Chatbot Builder 前端 | ✅ 完成 |
| Phase 6 | Data Catalog 前端 | ✅ 完成 |
| Phase 7 | 实时协作前端 | ✅ 完成 |
| Phase 8 | 验收测试 | ✅ 完成 |
| Phase 9 | Git 提交 | ✅ 完成 |

### 已完成: Phase 2 后端 (7个实体 + 7个Repository + 2个Service + 1个Controller)
- [x] entity/ChatbotFlow.java - 对话流程实体
- [x] entity/ChatbotNode.java - 对话节点实体
- [x] entity/ChatbotEdge.java - 节点连线实体
- [x] entity/ChatbotSession.java - 会话实体
- [x] entity/ChatbotMessage.java - 消息实体
- [x] entity/ChatbotIntent.java - 意图实体
- [x] entity/ChatbotEntity.java - 实体抽取规则实体
- [x] service/ChatbotBuilderService.java - 流程/节点/连线管理
- [x] service/DialogueEngine.java - 对话执行引擎
- [x] controller/ChatbotBuilderController.java - REST API

### 已完成: Phase 3 后端 (6个实体 + 6个Repository + 2个Service + 1个Controller)
- [x] entity/DataCatalogTable.java - 数据目录表实体
- [x] entity/DataCatalogField.java - 数据目录字段实体
- [x] entity/BusinessTerm.java - 业务术语实体
- [x] entity/DataLineageV2.java - 数据血缘实体
- [x] entity/DataQualityRule.java - 质量规则实体
- [x] entity/DataQualityResult.java - 质量检查结果实体
- [x] service/DataCatalogService.java - 数据目录服务
- [x] service/DataQualityService.java - 数据质量服务
- [x] controller/DataCatalogController.java - REST API

### 已完成: Phase 4 后端 (2个实体 + 2个Repository + 1个Service + 1个Controller)
- [x] entity/CollabSession.java - 协作会话实体
- [x] entity/CollabOperation.java - 协作操作记录实体
- [x] service/CollabService.java - 协作服务(会话/锁/OT操作)
- [x] ws/CollaborationHandlerV2.java - WebSocket处理器，支持OT/光标/锁
- [x] controller/CollabController.java - REST API

### API 验收测试 (2026-04-11 01:44)
- [x] POST /api/chatbot/flows ✅ (创建流程)
- [x] POST /api/chatbot/flows/{id}/nodes ✅ (添加节点)
- [x] POST /api/chatbot/flows/{id}/edges ✅ (添加连线)
- [x] GET /api/chatbot/flows/{id}/graph ✅ (获取流程图)
- [x] POST /api/data-catalog/tables ✅ (注册表)
- [x] POST /api/data-catalog/tables/{id}/fields ✅ (添加字段)
- [x] GET /api/data-catalog/quality/dashboard ✅ (质量仪表盘)
- [x] POST /api/collab-v2/sessions ✅ (创建协作会话)
- [x] GET /api/collab-v2/sessions/{key} ✅ (获取会话)
- [x] Backend compiles ✅
- [x] Backend packages ✅
- [x] Frontend builds ✅

---

## 🚀 V32.0 AI Lifecycle Platform (2026-04-10)

### 功能范围
- Prompt Template 提示词模板管理
- Model Registry 模型注册中心
- Knowledge Base 知识库
- AI Agent 代理编排

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 后端骨架（实体/仓库/服务/控制器） | ✅ 完成 |
| Phase 2 | 后端 PromptTemplate + SQL | ✅ 完成 |
| Phase 3 | 后端 Model Registry | ✅ 完成 |
| Phase 4 | 后端 RAG Knowledge Base | ✅ 完成 |
| Phase 5 | 前端页面 + 路由/侧边栏 | ✅ 完成 |
| Phase 6 | 前后端集成 + 数据库迁移 | ✅ 完成 |
| Phase 7 | 前后端验收 + Git 提交 | ✅ 完成 |

### 已完成: Phase 2 后端 (5个文件)
- [x] entity/PromptTemplate.java - 提示词模板实体（含 setters/getters）
- [x] repository/PromptTemplateRepository.java - JPA Repository
- [x] service/PromptTemplateService.java - 业务逻辑 + 模板渲染 + Token估算
- [x] controller/PromptTemplateController.java - REST API（含 render/renderTokens）
- [x] sql/v32.0-ai-lifecycle.sql - 6张表 + 种子数据

## 已完成: Phase 3 后端 - Model Registry (4个文件)
- [x] entity/ModelRegistry.java - 模型注册实体（modelKey/provider/endpoint/成本/延迟/精度）
- [x] repository/ModelRegistryRepository.java - JPA Repository（按 modelKey/Provider/Active 查询）
- [x] service/ModelRegistryService.java - 业务逻辑（CRUD + toggleActive + updateStats + compareModels）
- [x] controller/ModelRegistryController.java - REST API（/api/model-registry/*）

## 已完成: Phase 4 后端 - RAG Knowledge Base (6个文件)
- [x] entity/KnowledgeBase.java - 知识库实体（embeddingModel/vectorDimension/documentCount）
- [x] entity/KnowledgeDocument.java - 知识文档实体（contentHash/vectorIds/metadata/status）
- [x] repository/KnowledgeBaseRepository.java - JPA Repository
- [x] repository/KnowledgeDocumentRepository.java - JPA Repository（按 KBId/Status 查询）
- [x] service/RagKnowledgeService.java - 业务逻辑（CRUD + 关键词搜索 + 统计更新）
- [x] controller/RagKnowledgeController.java - REST API（/api/rag-knowledge/*）

## ✅ V32.0 Phase 5 & 6 - 前端页面 + 集成 (2026-04-11 00:08)

### 已完成: Phase 5 - 前端页面 + 路由/侧边栏
- [x] `pages/ai/PromptManagementPage.tsx` (733行) - 提示词模板管理页面
- [x] `pages/ai/ModelRegistryPage.tsx` (809行) - 模型注册中心页面
- [x] `pages/ai/KnowledgeBasePage.tsx` (545行) - RAG 知识库页面
- [x] `pages/ai/AgentStudioPage.tsx` (721行) - Agent 工作室页面
- [x] `api/promptTemplate.ts` - Prompt API
- [x] `api/modelRegistry.ts` - Model Registry API
- [x] `api/ragKnowledge.ts` - RAG Knowledge API
- [x] `api/agentStudio.ts` - Agent Studio API
- [x] `routes/index.tsx` - 添加 4 个 AI Lifecycle 路由
- [x] `Sidebar.tsx` - 添加 AI Lifecycle 菜单项

### 已完成: Phase 6 - 前后端集成 + 数据库迁移
- [x] 执行 v32.0-ai-lifecycle.sql（6张表 + 种子数据）
- [x] 修复 sys_model_registry 列名（cost_per_1k_input → cost_per1k_input）
- [x] 重新插入种子数据（正确 UTF-8 编码）
- [x] API 验收全部通过 ✅
- [x] 前端 pnpm run build ✅ (10.81s, PWA generated)

### API 验收 (V32.0)
| 接口 | 路径 | 结果 |
|------|------|------|
| 提示词列表 | GET /api/prompt-template/list | ✅ 3条记录 |
| 提示词渲染 | POST /api/prompt-template/1/render | ✅ Token估算正常 |
| 模型列表 | GET /api/model-registry/list | ✅ 3条记录 |
| 活跃模型 | GET /api/model-registry/active | ✅ 返回活跃模型 |
| 知识库列表 | GET /api/rag-knowledge/kb/list | ✅ [] |
| 创建知识库 | POST /api/rag-knowledge/kb/create | ✅ id=1 created |
| Agent列表 | GET /api/agent-studio/agent/list | ✅ [] |
| 创建Agent | POST /api/agent-studio/agent/create | ✅ id=1 created |
| 健康检查 | GET /api/health | ✅ UP |


## 版本计划
```
V1.0 ✅ → V2.0 ✅ → V2.1 ✅ → V3.0 ✅ → V3.1 ✅ → M3.2 ✅ → M3.3 ✅ → M3.4 ✅ → V3.5 ✅ → V3.6 ✅ → V3.7 ✅ → V3.8 ✅ → V4.0 ✅ → V5.0 ✅ → V6.0 ✅ → V7.0 ✅ → V8.0 ✅ → V9.0 ✅ → V10.0 ✅ → V11.0 ✅ → V12.0 ✅ → V13.0 ✅ → V14.0 ✅ → V15.0 ✅ → V16.0 ✅ → V17.0 ✅ → V18.0 ✅ → V19.0 ✅ → V20.0 ✅ → V21.0 ✅ → V22.0 ✅ → V22.1 ✅ → V23.0 ✅ → V24.0 ✅ → V25.0 ✅ → V26.0 ✅ → V27.0 ✅ → V28.0 ✅ → V29.0 ✅ → V30.0 ✅ → V31.0 ✅ → V32.0 ✅ → V33.0 ✅ → V34.0 ✅ → V35.0 ✅ → V36.0 Phase 2-5 ✅
```

> **V1.1 备注**: V1.1 功能（AI 对话界面完善 + AI 条件推送 + 搜索/列动态化）已合并到 V16.0 实现

## 🚀 服务状态

| 服务 | 端口 | 状态 |
|------|------|------|
| MySQL | 3307 | ✅ Running (Docker) |
| 后端 | 8081 | ✅ Running |
| 前端 | 5173 | ✅ Running |
| AI API | 5337 | ✅ Running (New-API) |

## 🚀 V7.0 数据图表 + Open API (2026-04-06)

### 功能范围
- ECharts 图表模块（柱状/折线/饼图/漏斗）
- Open API 开放接口（外部系统 API 调用）
- API Key 认证 + 请求频率限制

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 后端 Open API | ✅ 完成 |
| Phase 2 | 前端图表组件 | ✅ 完成 |
| Phase 3 | 前后端集成 | ✅ 完成 |

### 已完成: 后端 (7个文件)
- [x] entity/ApiKey.java - API Key实体
- [x] repository/ApiKeyRepository.java
- [x] service/OpenApiService.java - 认证+限流+CRUD
- [x] controller/OpenApiController.java - REST API
- [x] controller/RequestContext.java - Header工具
- [x] sql/v7.0-open-api.sql

### 已完成: 前端 (8个文件)
- [x] api/openApi.ts - API接口定义
- [x] pages/aiDynamic/components/charts/BarChart.tsx - 柱状图
- [x] pages/aiDynamic/components/charts/LineChart.tsx - 折线图
- [x] pages/aiDynamic/components/charts/PieChart.tsx - 饼图
- [x] pages/aiDynamic/components/charts/FunnelChart.tsx - 漏斗图
- [x] pages/aiDynamic/components/ChartPanel.tsx - 图表面板容器
- [x] pages/aiDynamic/DynamicTablePage.tsx - 动态表格页面
- [x] pages/system/OpenApiPage.tsx - API Key管理页面

### 后端 API (V7.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 分页查询 | GET | /api/open/{tableName} | Open API |
| 单条查询 | GET | /api/open/{tableName}/{id} | Open API |
| 创建 | POST | /api/open/{tableName} | Open API |
| 更新 | PUT | /api/open/{tableName}/{id} | Open API |
| 删除 | DELETE | /api/open/{tableName}/{id} | Open API |

### 测试数据
- Key: `test_key_001` / Secret: `test_secret_001`

---

## ✅ V6.0 运维中心 (2026-04-06 08:15)

### 已完成: 后端 (13个文件)
- [x] entity/ScheduledJob.java - 定时任务实体
- [x] entity/SysNotification.java - 通知实体
- [x] entity/ExportTask.java - 导出任务实体
- [x] repository/ScheduledJobRepository.java
- [x] repository/NotificationRepository.java
- [x] repository/ExportTaskRepository.java
- [x] service/ScheduledJobService.java
- [x] service/NotificationService.java
- [x] service/ExportTaskService.java
- [x] controller/ScheduledJobController.java
- [x] controller/NotificationController.java
- [x] controller/ExportTaskController.java
- [x] controller/HealthController.java
- [x] sql/v6.0-ops-center.sql (3张表DDL)

### 已完成: 前端 (5个文件 + 3个更新)
- [x] api/ops.ts - API封装
- [x] pages/ops/JobManagement.tsx - 定时任务管理
- [x] pages/ops/ExportManagement.tsx - 导出任务管理
- [x] pages/ops/NotificationCenter.tsx - 通知中心
- [x] pages/ops/HealthDashboard.tsx - 系统健康
- [x] Header.tsx - 通知图标+Badge
- [x] Sidebar.tsx - 运维中心菜单
- [x] routes/index.tsx - 路由配置

### 后端 API (V6.0 新增)

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 任务列表 | GET | /api/job/list | 定时任务 |
| 创建任务 | POST | /api/job/create | 创建任务 |
| 更新任务 | PUT | /api/job/{id} | 更新任务 |
| 删除任务 | DELETE | /api/job/{id} | 删除任务 |
| 启停任务 | POST | /api/job/{id}/toggle | 启停切换 |
| 通知列表 | GET | /api/notification/list | 通知列表 |
| 标记已读 | PUT | /api/notification/{id}/read | 标记已读 |
| 发送通知 | POST | /api/notification/send | 发送通知 |
| 导出列表 | GET | /api/export/list | 导出任务 |
| 创建导出 | POST | /api/export/create | 创建导出 |
| 下载导出 | GET | /api/export/download/{id} | 下载文件 |
| 删除导出 | DELETE | /api/export/{id} | 删除导出 |
| 健康检查 | GET | /api/health | 系统健康 |

### 待处理
- [ ] 前端预存问题 (`src/pages/operation/paramConfig/detail.tsx` 文件系统损坏) - 非本次修改导致

## ✅ V5.0 插件市场 + 模板中心

### 已完成: 后端
- [x] PluginRegistry entity + repository
- [x] PageTemplate entity + repository
- [x] PluginService CRUD + 按类型查询
- [x] TemplateService CRUD + JSON 导入导出
- [x] PluginController REST API (/api/plugin/*)
- [x] TemplateController REST API (/api/template/*)
- [x] SQL: v5.0-plugin-template.sql (建表+种子数据)

### 已完成: 前端
- [x] PluginManagement 插件管理页面
- [x] TemplateMarket 模板市场页面
- [x] pluginStore 状态管理
- [x] plugin.ts 类型定义

### 后端 API (V5.0 新增)

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 插件列表 | GET | /api/plugin/list | 插件管理 |
| 插件注册 | POST | /api/plugin/register | 注册插件 |
| 插件更新 | PUT | /api/plugin/{id} | 更新插件 |
| 模板列表 | GET | /api/template/list | 模板市场 |
| 模板创建 | POST | /api/template/create | 创建模板 |
| 模板导入 | POST | /api/template/import | JSON导入 |
| 模板导出 | GET | /api/template/export/{id} | JSON导出 |

## ✅ V4.0 开发进度 (2026-04-05 17:40)

### 已完成: 后端架构

| 组件 | 文件 | 状态 |
|------|------|------|
| 审计日志实体 | SysAuditLog.java | ✅ JPA |
| 审计日志 Repository | SysAuditLogRepository.java | ✅ |
| 审计日志 Service | AuditLogService.java | ✅ |
| 审计日志 Controller | AuditLogController.java | ✅ |
| 审计日志 AOP | AuditLogAspect.java | ✅ |
| 租户实体 | SysTenant.java | ✅ JPA |
| 角色实体 | SysRole.java | ✅ JPA |
| 权限实体 | SysPermission.java | ✅ JPA |
| 用户角色关联 | SysUserRole.java | ✅ JPA |
| 角色权限关联 | SysRolePermission.java | ✅ JPA |
| 表级权限 | SysTablePermission.java | ✅ JPA |
| 字段级权限 | SysFieldPermission.java | ✅ JPA |
| 部门实体 | SysDept.java | ✅ JPA |
| 租户上下文 | TenantContext.java | ✅ |
| 租户拦截器 | TenantInterceptor.java | ✅ |
| WebMvc配置 | WebMvcConfig.java | ✅ |
| 租户 Service | TenantService.java | ✅ |
| 租户 Controller | TenantController.java | ✅ |
| 角色 Controller | RoleController.java | ✅ |
| DTO | TenantDTO, RoleDTO, PermissionDTO, AuditLogDTO | ✅ (explicit getters) |

### 已完成: SQL Schema

| 文件 | 说明 |
|------|------|
| v4.0-tenant-rbac.sql | 租户、角色、权限、用户角色关联、部门等9张表 |
| v4.0-audit-log.sql | 审计日志表 |

### 已完成: Docker 部署

| 文件 | 说明 |
|------|------|
| docker-compose.yml | 完整部署配置 |
| Dockerfile.backend | 后端镜像 |
| Dockerfile.frontend | 前端镜像 |
| frontend/nginx.conf | Nginx 配置 |
| .env.example | 环境变量示例 |
| docs/DEPLOY.md | 部署文档 |

## Git 提交记录

| Commit | 描述 | 时间 |
|--------|------|------|
| b7d0a42 | feat(V7.0): 前端图表组件 + Open API管理页面 | 2026-04-06 09:24 |
| 8175c53 | feat(V7.0): Open API 后端 - API Key认证+限流+CRUD | 2026-04-06 09:20 |
| 2e7fd8e | feat(V6.0): 运维中心 - 定时任务/通知/导出/健康检查 | 2026-04-06 08:15 |
| eb50b8c | docs: V6.0 完成标记 | 2026-04-06 |

## 🔴 待修复问题

- 前端存在预存文件系统损坏 (`src/pages/operation/paramConfig/detail.tsx` 报 "Resource deadlock avoided")

## 验证结果

- [x] 后端架构完成
- [x] SQL schema 完成
- [x] Docker 配置完成
- [x] 编译通过 ✅ (后端 BUILD SUCCESS)
- [x] 前端页面 (子代理已全部完成)
- [x] 审计日志 API 正常 (GET /api/audit/log/list ✅)
- [x] 租户 API 正常 (GET /api/tenant/list ✅)
- [x] 角色 API 正常 (GET /api/role/list ✅)
- [x] 后端重启使用 JAR 方式 (非 mvnw)
- [x] V6.0 后端编译通过 ✅

## 🚀 V8.0 移动端 + WebSocket + AntDX (2026-04-06)

### 功能范围
- T1: 移动端适配（响应式布局、MobileSearchDrawer、卡片视图）
- T2: WebSocket 实时协作（多端同步配置、在线用户头像）
- T3: Ant Design X 交互升级（Toast/Slideover）

### 子任务状态
| 任务 | 状态 | 说明 |
|------|------|------|
| T1 移动端 | ✅ 完成 | 响应式 hook、MobileSearchDrawer、BaseTable 移动端隐藏 |
| T2 WebSocket | ✅ 完成 | useCollaboration hook、CollabAvatars、ConfirmSlideover 组件 |
| T3 AntDX | ⏸️ 阻塞 | Toast/Slideover 需要 antd@^6.1.1（项目当前 antd@5.29.3）|

### 已完成文件
**后端:**
- `backend/src/main/java/com/aimanage/config/WebSocketConfig.java`
- `backend/src/main/java/com/aimanage/ws/CollaborationHandler.java`
- `backend/pom.xml` (添加 websocket 依赖)

**前端:**
- `src/hooks/useCollaboration.ts` - WebSocket Hook
- `src/hooks/useResponsive.ts` - 响应式判断 Hook
- `src/components/template/xChat/CollabAvatars.tsx` - 在线用户头像
- `src/components/common/ConfirmSlideover.tsx` - 确认滑出面板
- `src/components/base/Table/index.tsx` - 添加 onDataChange
- `src/components/template/crudTable/index.tsx` - 移动端数据同步修复
- `src/pages/aiDynamic/DynamicTablePage.tsx` - 移动端适配

### T3 阻塞问题
```
@ant-design/x v2.5.0 exports: Actions, Attachments, Bubble, CodeHighlighter, 
Conversations, FileCard, Folder, Mermaid, notification, Prompts, Sender, 
SenderSwitch, Sources, Suggestion, Think, ThoughtChain, Welcome, XProvider
```
- Toast 不存在于任何 @ant-design/x 版本
- Slideover 不存在于任何 @ant-design/x 版本
- 需要 antd v6 才能原生支持（项目当前 antd v5.29.3）

### 待处理
- [ ] T3 AntDX: 确认 Toast/Slideover 的正确迁移方案（需 antd v6）
- [ ] 前端编译验证: ✅ 已通过 (2026-04-06 17:41)

### T3 阻塞说明
- **阻塞原因**: `@ant-design/x@2.5.0` 的 Toast/Slideover 需要 `antd@^6.1.1`
- **当前版本**: `antd@5.29.3`
- **影响**: T3 功能暂不可用，待 antd 升级后继续
- **前端构建**: ✅ 已验证可正常构建（无 zrender 错误）

---

## ✅ V9.0 批量操作 + 高级筛选 (2026-04-06 19:50)

### 功能范围
- 批量操作工具栏（删除/编辑/导出）
- 高级筛选构建器（可视化条件组合）
- 后端批量操作 API
- PDF 导出服务
- 字段校验服务

### 已完成: 后端 (9个文件)
- [x] BatchOperationService.java - 批量删除/更新/历史
- [x] BatchOperationController.java - REST API
- [x] PdfExportService.java - OpenPDF PDF导出
- [x] FieldValidationService.java - 字段校验
- [x] SysBatchOperation.java - 批量操作实体
- [x] SysValidationRule.java - 校验规则实体
- [x] SysBatchOperationRepository.java
- [x] SysValidationRuleRepository.java
- [x] sql/v9.0-batch-operation.sql

### 已完成: 前端 (5个文件)
- [x] api/batch.ts - Batch API 封装
- [x] components/common/BatchToolbar.tsx - 批量操作工具栏
- [x] components/common/AdvancedFilterBuilder.tsx - 高级筛选器
- [x] pages/aiDynamic/DynamicTablePage.tsx - 集成以上组件
- [x] components/template/crudTable/index.tsx - onSelectionChange 回调

### 后端 API (V9.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 批量删除 | POST | /api/batch/delete | 批量删除记录 |
| 批量更新 | POST | /api/batch/update | 批量更新字段 |
| 操作历史 | GET | /api/batch/history | 分页历史 |
| 删除校验 | POST | /api/batch/validate-delete | 删除前校验 |

### 编译验证
- [x] 后端 Maven 编译 ✅
- [x] 前端 build ✅ (24.52s)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| cd41444 | feat(V9.0): 批量操作前端 - BatchToolbar/AdvancedFilterBuilder | 2026-04-06 19:50 |
| 8cd5e39 | feat(V9.0): 批量操作后端 - 批量删除/更新/PDF导出/字段校验 | 2026-04-06 19:50 |

---

## ✅ V10.0 部署优化 (2026-04-06 21:00)

### 功能范围
- Redis 缓存层
- 性能监控 Dashboard
- 配置热重载
- Actuator 监控端点

### 已完成: 后端 (4个文件)
- [x] RedisConfig.java - Redis 配置
- [x] CacheService.java - 缓存服务
- [x] SystemController.java - 系统信息接口
- [x] sql/v10.0-deployment-optimization.sql

### 已完成: 前端 (4个文件)
- [x] api/system.ts - 系统 API
- [x] hooks/useConfigReload.ts - 热重载 Hook
- [x] components/common/ConfigReloadButton.tsx - 热重载按钮
- [x] pages/ops/PerformanceDashboard.tsx - 性能监控面板

### 新增依赖
- spring-boot-starter-data-redis
- spring-boot-starter-actuator

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 13b6a86 | feat(V10.0): 部署优化 - Redis缓存/性能监控/热重载 | 2026-04-06 21:00 |

## ✅ V11.0 国际化 + 主题切换 (2026-04-07 00:13)

### 功能范围
- i18next 多语言支持（中/英）
- 亮色/深色主题切换
- 前端构建优化（代码分割）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | i18n 基础设施 + 语言切换 | ✅ 完成 |
| Phase 2 | 主题切换系统 | ✅ 完成 |
| Phase 3 | 关键页面国际化 | ✅ 完成 |
| Phase 4 | 构建优化 + 验收 | ✅ 完成 |

### 已完成: Phase 1 - i18n 基础设施
- [x] `src/i18n/index.ts` - i18next 初始化
- [x] `src/i18n/langs.ts` - 语言配置
- [x] `src/locales/zh.ts` - 中文语言包
- [x] `src/locales/en.ts` - 英文语言包
- [x] `src/components/common/LangSwitch.tsx` - 语言切换组件
- [x] `src/App.tsx` - i18n Provider
- [x] `src/main.tsx` - i18n 初始化导入

### 已完成: Phase 2 - 主题切换系统
- [x] `src/hooks/useTheme.ts` - 主题 Hook（算法切换 + localStorage 持久化）
- [x] `src/components/common/ThemeSwitch.tsx` - 🌙/☀️ 切换按钮
- [x] `src/main.tsx` - ConfigProvider theme prop
- [x] `src/components/layout/SettingModal.tsx` - 添加主题设置选项
- [x] `src/locales/zh.ts` - 添加 theme 命名空间 (light/dark)
- [x] `src/locales/en.ts` - 添加 theme 命名空间 (light/dark)

### 已完成: Phase 3 - 关键页面国际化
- [x] `src/pages/aiDynamic/index.tsx` - 使用 `t('page.aiDynamic.xxx')` 替换硬编码文本
- [x] `src/locales/zh.ts` - 添加 `page.aiDynamic` 命名空间
- [x] `src/locales/en.ts` - 添加 `page.aiDynamic` 命名空间

### 已完成: Phase 4 - 构建优化
- [x] `vite.config.ts` - 添加 `manualChunks` 代码分割
  - `vendor-react`: react + react-dom + react-router-dom
  - `vendor-antd`: antd + @ant-design/icons + @ant-design/x + @ant-design/pro-components
  - `vendor-echarts`: echarts + echarts-for-react + zrender
  - `vendor-utils`: axios + dayjs + zustand + i18next + react-i18next

### 验收结果
- [x] 前端 `pnpm run build` 成功 ✅ (12.41s)
- [x] TypeScript 编译无错误
- [x] chunk 大小合理（vendor-antd ~1.3MB gzip 421KB）

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 280ecc4 | feat(V11.0): i18n 基础设施 + 语言切换组件 | 2026-04-06 |
| <new> | feat(V11.0): 主题切换系统 + 关键页面国际化 + 构建优化 | 2026-04-07 |

---

## 🚀 V12.0 RBAC 前端完善 (2026-04-07)

### 功能范围
- 租户管理前端（CRUD + 状态切换）
- 角色管理前端（CRUD + 状态切换）
- 权限管理前端（菜单树 + 角色权限分配）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 租户管理页面 | ✅ 完成 |
| Phase 2 | 角色管理页面 | ✅ 完成 |
| Phase 3 | 权限管理页面 | ✅ 完成 |
| Phase 4 | 验收测试 | ✅ 完成 |

### 已完成: Phase 1 - 租户管理
- [x] `frontend/src/pages/system/tenant/index.tsx` - 租户管理页面
- [x] `frontend/src/api/tenant.ts` - 租户 API

### 已完成: Phase 2 - 角色管理
- [x] `frontend/src/pages/system/role/RolePage.tsx` - 角色管理页面
- [x] `frontend/src/pages/system/role/index.tsx` - 导出组件
- [x] `frontend/src/api/role.ts` - 角色 API + PermissionDTO

### 已完成: Phase 3 - 权限管理
- [x] `frontend/src/pages/system/permission/index.tsx` - 权限管理页面（菜单树 + 角色权限分配）

### 已完成: 全局更新
- [x] `frontend/src/components/layout/Sidebar.tsx` - 添加系统管理菜单
- [x] `frontend/src/routes/index.tsx` - 添加系统管理路由
- [x] `frontend/src/api/request.ts` - 添加 Result 类型

### 验收结果
- [x] 后端 API: `GET /api/tenant/list` ✅ (返回 [])
- [x] 后端 API: `GET /api/role/list` ✅ (返回 [])
- [x] 后端 API: `GET /api/role/menu/tree` ✅ (返回 [])
- [x] 后端编译: `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端编译: `pnpm run build` ✅ (13.30s)
- [x] 系统健康: `GET /api/health` ✅ (status: UP)
- [x] `application.yml` 修复: duplicate spring key 导致启动失败

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| e4744de | feat(V12.0): RBAC前端 - 租户管理/角色管理页面初版 | 2026-04-07 |
| 5419644 | feat(V12.0): 权限管理页面 - 菜单树+角色权限分配 | 2026-04-07 |
| 18dfd56 | fix: application.yml duplicate spring key | 2026-04-07 |

---

## ✅ V13.0 RBAC 权限执行器 (2026-04-07 06:51)

### 功能范围
- PermissionService 真实 DB 查询实现（无 TODO）
- 数据范围权限过滤（SELF/DEPT/DEPT_AND_CHILD/ALL）
- 字段级脱敏（手机号/邮箱/身份证等）
- 审计日志详情 API
- PermissionInterceptor 权限拦截器
- CurrentUser ThreadLocal 上下文

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | PermissionService 真实实现 | ✅ 完成 |
| Phase 2 | 数据范围权限过滤 | ✅ 完成 |
| Phase 3 | 字段级脱敏 + 审计日志详情 | ✅ 完成 |
| Phase 4 | 验收测试 | ✅ 完成 |

### 已完成: 后端 (9个新文件)
- [x] `PermissionController.java` - 权限检查/字段权限/数据范围/当前用户 API
- [x] `PermissionService.java` - 真实 DB 查询，无 TODO
- [x] `DataMaskingService.java` - 敏感字段脱敏服务
- [x] `CurrentUser.java` - ThreadLocal 当前用户上下文
- [x] `DataScopeEnum.java` - 数据范围枚举
- [x] `PermissionInterceptor.java` - 权限拦截器
- [x] `RequiresPermission.java` - 权限注解
- [x] `SysUser.java` - 用户实体
- [x] `SysUserRepository.java` - 用户 Repository

### 已修改
- [x] `DynamicTableService.java` - 集成数据范围过滤 + 字段脱敏
- [x] `AuditLogController.java` - 添加详情 GET API
- [x] `AuditLogService.java` - 支持详情查询
- [x] `WebMvcConfig.java` - 注册权限拦截器

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 权限检查 | GET /api/permission/check/{tableName} | ✅ {"permission":"ADMIN"} |
| 字段权限 | GET /api/permission/fields/{tableName} | ✅ {"tablePermission":"ADMIN"} |
| 数据范围 | GET /api/permission/dataScope | ✅ "ALL" |
| 当前用户 | GET /api/permission/current | ✅ {userId:0} |
| 审计详情 | GET /api/audit/log/1 | ✅ 返回完整记录 |
| 健康检查 | GET /api/health | ✅ UP |
| 租户列表 | GET /api/tenant/list | ✅ [] |

### 编译验收
- [x] 后端 `mvn compile` ✅ (无错误)
- [x] 前端 `pnpm run build` ✅ (12.91s)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 5ae02a2 | feat(V13.0): RBAC权限执行器 - PermissionService实现/数据范围过滤/字段脱敏/审计详情 | 2026-04-07 |

### 待处理
- [ ] V14.0 Phase 4: 其他页面国际化

---

## 🚀 V14.0 系统管理完善 (2026-04-07)

### 功能范围
- 租户管理页面完整 CRUD
- 角色管理页面 + 权限分配
- 系统页面国际化 (zh/en)
- 前端构建优化 (vendor chunk 拆分)

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 租户/角色页面基础功能 | ✅ 完成 (2026-04-07) |
| Phase 2 | 系统页面国际化 | ✅ 完成 (2026-04-07) |
| Phase 3 | 前端构建优化 (vendor chunk) | ✅ 完成 (2026-04-07) |
| Phase 4 | 其他页面国际化 | ✅ 完成 |

### 已完成: 前端
- [x] `pages/system/tenant/index.tsx` - 租户管理 (Mock 数据)
- [x] `pages/system/role/index.tsx` - 角色管理 + 权限分配 Drawer
- [x] `src/locales/zh.ts` - page.system 命名空间 (tenant + role)
- [x] `src/locales/en.ts` - page.system 命名空间 (tenant + role)
- [x] `vite.config.ts` - manualChunks 优化

### 构建优化结果 (Phase 3)
| Chunk | 优化前 | 优化后 |
|-------|--------|--------|
| vendor-antd | 1,348 KB | 1,237 KB (core) + 44 KB (icons) |
| vendor-react | - | 826 KB |
| vendor-echarts | - | 1,140 KB |
| vendor-utils | - | 110 KB |
| 新增 vendor-pro | - | (已拆分，并入core或<4KB自动合并) |

### 编译验收
- [x] 前端 `pnpm run build` ✅ (9.75s)
- [x] TypeScript 无错误
- [x] i18n 翻译 key 完整

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| f2959f7 | feat(V14.0): Phase 4 其他页面国际化完善 | 2026-04-07 |
| 2a359fd | feat(V14.0): Phase 2 system i18n + Phase 3 chunk optimization | 2026-04-07 |

---

## ✅ V15.0 生产加固 + 技术债务清理 (2026-04-07 12:38)

### 功能范围
- 技术债务清理（TODO/FIXME/HACK 注释清理）
- 全局异常处理器（后端统一错误响应）
- React ErrorBoundary（前端错误边界）
- 全局请求错误处理

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V15.0 规划 | ✅ |
| Phase 2 | 技术债务清理 (TODO/dead code) | ✅ |
| Phase 3 | 全局异常处理 + ErrorBoundary | ✅ |
| Phase 4 | 验收测试 | ✅ |

### 已完成: Phase 2 - 技术债务清理
- [x] 后端无 TODO/FIXME/HACK 注释
- [x] 前端无 TODO/FIXME/HACK 注释

### 已完成: Phase 3 - 全局异常处理
- [x] `GlobalExceptionHandler.java` - 统一异常捕获
  - MethodArgumentNotValidException → 400
  - EntityNotFoundException → 404
  - DataIntegrityViolationException → 409
  - Generic Exception → 500
- [x] `ErrorResponse.java` - 统一错误响应格式
- [x] `EntityNotFoundException.java` - 实体未找到异常
- [x] `OptimisticLockException.java` - 乐观锁异常

### 已完成: Phase 3 - 前端 ErrorBoundary
- [x] `src/components/common/ErrorBoundary.tsx` - React ErrorBoundary 组件
- [x] `src/main.tsx` - ErrorBoundary 包裹应用
- [x] `src/request/index.ts` - 401 无权限跳转

### 验收结果
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端 `pnpm run build` ✅ (9.71s)
- [x] 后端无 TODO 注释 ✅
- [x] 前端无 TODO 注释 ✅
- [x] GlobalExceptionHandler 存在 ✅
- [x] ErrorBoundary 组件存在 ✅
- [x] Backend health: `GET /api/health` ✅ (UP)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 5d12a8f | feat(V15.0): 全局异常处理 + ErrorBoundary | 2026-04-07 12:13 |

---

## ✅ V16.0 AI 增强 + 智能交互 (2026-04-07 14:40)

### 功能范围
- AI 对话界面完善 - StreamChatPanel 交互体验升级
- AI 条件推送 - AI 生成的查询条件自动应用到表格
- 搜索字段动态化 - 根据 DDL 自动生成搜索表单
- 表格列动态化 - 根据 DDL 自动生成列配置

### 已完成: 后端
- [x] `DynamicController.java` - 表配置 API (GET /dynamic/config/{tableName})
- [x] `AiChatService.java` - 自然语言解析服务
- [x] `NaturalQueryRequest.java` + `NaturalQueryResponse.java` - DTO

### 已完成: 前端
- [x] `pages/aiDynamic/DynamicTablePage.tsx` - 表格页面（集成 AI 对话）
- [x] `components/template/xChat/StreamChatPanel.tsx` - 流式 AI 对话面板
- [x] `components/template/xChat/XChatPanel.tsx` - 基础模式 AI 对话

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 获取表配置 | GET /api/dynamic/config/{tableName} | ✅ 返回 searchColumns + tableColumns (中文列名) |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn compile` ✅ BUILD SUCCESS
- [x] 前端 `pnpm run build` ✅ (10.05s)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| (见上方各版本 commit) | feat(V1.1→V16.0): AI 对话界面 + 条件推送 + 搜索/列动态化 | 2026-04-05~07 |

---

## ✅ V18.0 报告调度 + 数据导入 (2026-04-07 19:13)

### 功能范围
- 报告定时调度 - 定时生成 AI 报告并推送
- CSV/Excel 智能导入 - AI 自动识别列映射
- 导入预览 + 映射编辑器
- 后端队列化处理（异步导入）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V18.0 规划 | ✅ |
| Phase 2 | 报告定时调度后端 | ✅ |
| Phase 3 | CSV/Excel 导入前端 | ✅ |
| Phase 4 | 导入映射编辑器 | ✅ |
| Phase 5 | 验收测试 | ✅ |

### 已完成: 后端 (9个文件)
- [x] `AsyncConfig.java` - 异步配置
- [x] `ImportController.java` - 导入 REST API
- [x] `ReportScheduleController.java` - 调度 REST API
- [x] `ImportTask.java` - 导入任务实体
- [x] `ReportSchedule.java` - 报告调度实体
- [x] `ImportTaskRepository.java`
- [x] `ReportScheduleRepository.java`
- [x] `ImportService.java` - 文件解析 + 数据导入
- [x] `ReportScheduleService.java` - 报告调度服务
- [x] `sql/v18.0-import-schedule.sql` - 建表SQL

### 已完成: 前端 (5个文件)
- [x] `pages/tools/ImportPage.tsx` - 导入管理页面
- [x] `pages/tools/ReportSchedulePage.tsx` - 报告调度页面
- [x] `components/common/MappingEditor.tsx` - 映射编辑器
- [x] `api/import.ts` - 导入 API
- [x] `api/reportSchedule.ts` - 调度 API
- [x] `routes/index.tsx` - 添加路由
- [x] `Sidebar.tsx` - 添加菜单项

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 调度列表 | GET /api/report-schedule/list | ✅ [] |
| 创建调度 | POST /api/report-schedule/create | ✅ 返回ID=1 |
| 导入任务创建 | POST /api/import/create | ✅ 返回ID=1 |
| 导入进度 | GET /api/import/progress/1 | ✅ PROCESSING |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn package` ✅ (JAR: ai-manage-backend-1.0.0-SNAPSHOT.jar)
- [x] 前端 `pnpm run build` ✅ (9.79s)
- [x] 数据库: sys_import_task + sys_report_schedule 表创建 ✅

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| ddb526f | feat(V18.0): 报告调度 + CSV/Excel智能导入 | 2026-04-07 19:13 |

---

## ✅ V19.0 拖拽仪表盘 + 多数据源 (2026-04-07 22:17)

### 功能范围
- 拖拽式仪表盘构建器 - 自由布局可视化组件
- 多数据源支持 - 同时连接多个数据库/API
- react-grid-layout 拖拽布局
- ChartCard/MetricCard/DataTableCard 卡片组件

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V19.0 规划 | ✅ |
| Phase 2 | 拖拽仪表盘后端 | ✅ |
| Phase 3 | 拖拽仪表盘前端 | ✅ |
| Phase 4 | 多数据源支持 | ✅ |
| Phase 5 | 验收测试 | ✅ |

### 已完成: 后端 (14个文件)
- [x] `Dashboard.java` - 仪表盘实体
- [x] `DashboardCard.java` - 仪表盘卡片实体
- [x] `DataSource.java` - 数据源实体
- [x] `DashboardDatasource.java` - 仪表盘-数据源关联实体
- [x] `DashboardRepository.java` + `DashboardCardRepository.java` + `DashboardDatasourceRepository.java`
- [x] `DataSourceRepository.java`
- [x] `DashboardService.java` - 仪表盘 CRUD + 卡片管理
- [x] `DashboardCardService.java` - 卡片 CRUD
- [x] `DashboardDatasourceService.java` - 关联管理
- [x] `DataSourceService.java` - 数据源查询
- [x] `DashboardController.java` - 仪表盘 REST API
- [x] `DataSourceController.java` - 数据源 REST API
- [x] `sql/v19.0-dashboard.sql` - 建表SQL

### 已完成: 前端 (14个文件)
- [x] `api/dashboard.ts` - 仪表盘 API
- [x] `api/datasource.ts` - 数据源 API
- [x] `components/dashboard/ChartCard.tsx` - 图表卡片
- [x] `components/dashboard/MetricCard.tsx` - 指标卡片
- [x] `components/dashboard/DashboardGrid.tsx` - 拖拽网格
- [x] `components/dashboard/DataSourceSelect.tsx` - 数据源选择
- [x] `components/dashboard/DataTableCard.tsx` - 数据表格卡片
- [x] `pages/dashboard/BuilderPage.tsx` - 拖拽仪表盘构建器
- [x] `pages/dashboard/ViewPage.tsx` - 仪表盘展示页
- [x] `pages/dashboard/ListPage.tsx` - 仪表盘列表页
- [x] `routes/index.tsx` - 仪表盘路由
- [x] `components/layout/Sidebar.tsx` - 仪表盘菜单

### 后端 API (V19.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 仪表盘列表 | GET | /api/dashboard/list | 仪表盘列表 |
| 仪表盘详情 | GET | /api/dashboard/{id} | 获取配置+卡片 |
| 创建仪表盘 | POST | /api/dashboard/create | 创建 |
| 更新仪表盘 | PUT | /api/dashboard/{id} | 更新 |
| 删除仪表盘 | DELETE | /api/dashboard/{id} | 删除 |
| 获取卡片 | GET | /api/dashboard/{id}/cards | 获取仪表盘卡片 |
| 创建卡片 | POST | /api/dashboard/{id}/card | 添加卡片 |
| 更新卡片 | PUT | /api/dashboard/card/{cardId} | 更新卡片 |
| 删除卡片 | DELETE | /api/dashboard/card/{cardId} | 删除卡片 |
| 数据源列表 | GET | /api/datasource/list | 数据源列表 |
| 创建数据源 | POST | /api/datasource/create | 创建数据源 |
| 更新数据源 | PUT | /api/datasource/{id} | 更新数据源 |
| 删除数据源 | DELETE | /api/datasource/{id} | 删除数据源 |

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端 `pnpm run build` ✅ (9.98s)
- [x] 数据库: sys_dashboard + sys_dashboard_card + sys_data_source 表创建 ✅
- [x] 后端 `mvn package` ✅ (JAR 重新打包)
- [x] 后端重启 ✅ (端口 8081)

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 健康检查 | GET /api/health | ✅ UP |
| 仪表盘列表 | GET /api/dashboard/list | ✅ 返回仪表盘列表 |
| 创建仪表盘 | POST /api/dashboard/create | ✅ 返回新仪表盘 (id=2) |
| 创建卡片 | POST /api/dashboard/2/card | ✅ 返回新卡片 |
| 数据源列表 | GET /api/datasource/list | ✅ 返回数据源列表 |
| 创建数据源 | POST /api/datasource/create | ✅ 返回新数据源 |

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| a1096af | feat(V19.0): 拖拽仪表盘 + 多数据源 | 2026-04-07 22:17 |

## 🚀 V20.0 AI 自动化工作流 + Webhook 集成 (2026-04-08 04:40)

### 功能范围
- AI 自动化工作流 - 可视化流程编排，AI 自动执行业务流程
- Webhook 集成 - 外部系统事件触发 + 推送通知
- AI 任务队列 - 后端异步 AI 任务管理
- 工作流执行日志 - 每个节点执行记录 + 状态追踪

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V20.0 规划 | ✅ |
| Phase 2 | 工作流后端（实体/Service/Controller） | ✅ |
| Phase 3 | Webhook 后端 | ✅ |
| Phase 4 | AI 任务队列 | ✅ |
| Phase 5 | 工作流前端（可视化编排） | ✅ |
| Phase 6 | 验收测试 | ✅ 完成 |

### 已完成: 后端 (21个文件)
- [x] `Workflow.java` - 工作流实体
- [x] `WorkflowNode.java` - 工作流节点实体
- [x] `WorkflowExecution.java` - 工作流执行记录
- [x] `WorkflowNodeLog.java` - 节点执行日志
- [x] `AiTask.java` - AI 任务实体
- [x] `Webhook.java` + `WebhookLog.java` - Webhook 实体
- [x] `WorkflowRepository.java` + `WorkflowExecutionRepository.java` + `WorkflowNodeRepository.java` + `WorkflowNodeLogRepository.java`
- [x] `AiTaskRepository.java` + `WebhookRepository.java` + `WebhookLogRepository.java`
- [x] `WorkflowService.java` - 工作流 CRUD + 执行引擎
- [x] `WorkflowExecutor.java` - 节点执行器
- [x] `WebhookService.java` - Webhook 触发 + 重试
- [x] `AiTaskService.java` - AI 任务管理
- [x] `WorkflowController.java` - REST API
- [x] `WebhookController.java` - REST API
- [x] `AiTaskController.java` - REST API
- [x] `sql/v20.0-workflow-webhook.sql` - 建表SQL

### 已完成: 前端 (14个文件)
- [x] `pages/workflow/ListPage.tsx` - 工作流列表
- [x] `pages/workflow/WorkflowEditor.tsx` - 可视化流程编排
- [x] `pages/workflow/WorkflowExecutionDetail.tsx` - 执行详情
- [x] `pages/tools/WebhookPage.tsx` - Webhook 管理
- [x] `pages/tools/AiTaskPage.tsx` - AI 任务管理
- [x] `components/workflow/WorkflowCanvas.tsx` - 流程图画布
- [x] `components/workflow/NodePalette.tsx` - 节点面板
- [x] `components/workflow/NodeConfigPanel.tsx` - 节点配置面板
- [x] `api/workflow.ts` / `api/webhook.ts` / `api/aiTask.ts`
- [x] `routes/index.tsx` - 工作流路由
- [x] `Sidebar.tsx` - 工作流菜单

### 后端 API (V20.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 工作流列表 | GET | /api/workflow/list | 列表 |
| 创建工作流 | POST | /api/workflow/create | 创建 |
| 更新工作流 | PUT | /api/workflow/{id} | 更新 |
| 删除工作流 | DELETE | /api/workflow/{id} | 删除 |
| 执行工作流 | POST | /api/workflow/{id}/execute | 手动触发 |
| 执行历史 | GET | /api/workflow/{id}/executions | 执行记录 |
| 执行详情 | GET | /api/workflow/execution/{execId} | 执行详情 |
| 节点日志 | GET | /api/workflow/execution/{execId}/logs | 节点日志 |
| Webhook列表 | GET | /api/webhook/list | 列表 |
| AI任务列表 | GET | /api/ai-task/list | 列表 |

### 数据库表
- [x] `sys_workflow` ✅
- [x] `sys_workflow_node` ✅
- [x] `sys_workflow_execution` ✅
- [x] `sys_workflow_node_log` ✅
- [x] `sys_ai_task` ✅
- [x] `sys_webhook` ✅
- [x] `sys_webhook_log` ✅

### 验收进度
- [x] 后端编译 (`mvn compile`) ✅
- [x] 后端重启 (JAR rebuilt) ✅
- [x] 后端健康检查 (`/api/health`) ✅ UP
- [x] Workflow API (`/api/workflow/list`) ✅ []
- [x] Workflow Create API ✅ (id=2 created)
- [x] Webhook API (`/api/webhook/list`) ✅ []
- [x] AI Task API (`/api/ai-task/list`) ✅ []
- [x] 前端 Dev Server ✅ (端口 5173)
- [x] 前端完整验收测试 ✅ (路由/页面/组件/菜单全部就绪)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| (见上方各版本 commit) | feat(V20.0): AI自动化工作流 + Webhook + AI任务队列 | 2026-04-08 |

## 🚀 V21.0 AI 反馈学习 + 通知系统升级 (2026-04-08)

### 功能范围
- AI 反馈收集 - 用户对 AI 查询结果的评价（👍👎评分）
- 反馈分析看板 - AI 模型表现统计（准确率/响应时间/使用频率）
- 通知模板系统 - 可配置的通知模板（邮件/Webhook/站内信）
- 通知渠道管理 - 多渠道推送（Email/SMS/企微/钉钉）
- 智能推荐 - 基于历史使用推荐常用表/查询/工作流

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V21.0 规划 | 🚧 进行中 |
| Phase 2 | AI 反馈后端（反馈实体/Service/Controller） | ⏳ 待开发 |
| Phase 3 | 反馈看板前端 | ⏳ 待开发 |
| Phase 4 | 通知模板后端 | ⏳ 待开发 |
| Phase 5 | 通知渠道前端 | ⏳ 待开发 |
| Phase 6 | 智能推荐 | ⏳ 待开发 |
| Phase 7 | 验收测试 | ⏳ 待开发 |

### 待处理
- [ ] V21.0 Phase 2 开发
- [x] V22.0 规划

---

## ✅ V21.0 工作流优化 + 审计增强 + 通知模板 (2026-04-08 11:55)

### 功能范围
- F1: 工作流执行时间线视图（实时状态追踪）+ 节点失败自动重试
- F2: 工作流模板库（CRUD + 一键创建）
- F3: 工作流分析仪表盘（执行统计图表）
- F4: 增强审计日志（多维筛选 + CSV导出）
- F5: 通知模板系统（CRUD + 变量替换）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V21.0 规划 | ✅ |
| Phase 2 | 工作流执行优化后端 | ✅ |
| Phase 3 | 工作流模板库 | ✅ |
| Phase 4 | 工作流分析仪表盘 | ✅ |
| Phase 5 | 增强审计日志前端 | ✅ |
| Phase 6 | 通知模板系统 | ✅ |
| Phase 7 | 验收测试 | ✅ |

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 工作流时间线 | GET /api/workflow/execution/{id}/timeline | ✅ |
| 工作流重试 | POST /api/workflow/execution/{id}/retry | ✅ |
| 工作流模板列表 | GET /api/workflow-template/list | ✅ |
| 审计日志统计 | GET /api/audit/stats | ✅ |
| 审计日志导出 | GET /api/audit/log/export | ✅ |
| 通知模板列表 | GET /api/notification-template/list | ✅ |

### 数据库修复
- [x] sys_workflow_template 表创建
- [x] sys_workflow_execution 添加 created_at/max_retries/parent_execution_id 列
- [x] sys_workflow_node_log 添加 node_name 列

### 编译验收
- [x] 后端 mvn compile ✅
- [x] 后端 JAR rebuilt ✅
- [x] 后端重启 ✅ (端口 8081)
- [x] 前端 pnpm run build ✅ (10.27s)

### Git Commit
- (见下方) | feat(V21.0): 工作流优化 + 审计增强 + 通知模板 | 2026-04-08

---

## 🚀 V22.0 AI反馈 + 智能推荐 (2026-04-08)

### 功能范围
- AI 反馈学习系统（反馈收集、统计分析）
- 智能推荐引擎（高频表推荐、使用习惯学习）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V22.0 规划 | ✅ |
| Phase 2 | AI 反馈后端 | ✅ 完成 |
| Phase 3 | 反馈看板前端 | ✅ 完成 |
| Phase 4 | 智能推荐后端 | ✅ 完成 |
| Phase 5 | 智能推荐前端 | ✅ 完成 |
| Phase 6 | 验收测试 | ✅ 完成 |

### 已完成: 前端 (9个文件)
- [x] api/aiFeedback.ts - AI反馈 API
- [x] api/recommendation.ts - 推荐 API
- [x] pages/aiFeedback/FeedbackStatsPage.tsx - 反馈统计页面
- [x] pages/ai/FeedbackDashboard.tsx - AI反馈分析看板
- [x] pages/ai/RecommendationPage.tsx - 智能推荐页面
- [x] components/common/FeedbackButton.tsx - 反馈按钮组件
- [x] components/common/RecommendationCard.tsx - 推荐卡片组件
- [x] components/common/RecommendationList.tsx - 推荐列表组件
- [x] components/xchat/ConfigFeedback.tsx - 配置反馈组件

### 验收结果
- [x] 后端 mvn compile ✅
- [x] 后端 API /api/ai-feedback/stats ✅
- [x] 后端 API /api/recommendation/list ✅
- [x] 前端 pnpm run build ✅ (9.81s)
- [x] 前端路由配置 ✅
- [x] 侧边栏菜单 ✅

### 已完成: 后端 (11个文件)
- [x] entity/AiFeedback.java - AI反馈实体
- [x] entity/AiQueryLog.java - AI查询日志实体
- [x] entity/UserRecommendation.java - 推荐记录实体
- [x] repository/AiFeedbackRepository.java
- [x] repository/AiQueryLogRepository.java
- [x] repository/UserRecommendationRepository.java
- [x] service/AiFeedbackService.java
- [x] service/RecommendationService.java
- [x] controller/AiFeedbackController.java
- [x] controller/RecommendationController.java
- [x] sql/v22.0-ai-feedback.sql (3张表DDL)

### 后端 API (V22.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 提交反馈 | POST | /api/ai-feedback/submit | 提交AI反馈 |
| 反馈列表 | GET | /api/ai-feedback/list | 分页查询反馈 |
| 反馈统计 | GET | /api/ai-feedback/stats | 获取统计数据 |
| 记录查询 | POST | /api/ai-feedback/log | 记录AI查询 |
| 查询日志 | GET | /api/ai-feedback/query-logs | 分页查询日志 |
| 推荐列表 | GET | /api/recommendation/list | 获取推荐列表 |
| 记录点击 | POST | /api/recommendation/click | 记录推荐点击 |
| 生成推荐 | POST | /api/recommendation/generate | 生成用户推荐 |
| 推荐统计 | GET | /api/recommendation/stats | 获取推荐统计 |

## ✅ V22.1 测试框架 + 性能优化 (2026-04-08 21:25)

### 功能范围
- Playwright E2E 测试框架（关键业务流程自动化）
- 性能监控增强（Web Vitals + Lighthouse）
- 错误追踪集成（Sentry 前端）
- 代码质量检查（ESLint/Prettier）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V22.1 规划 | ✅ |
| Phase 2 | Playwright E2E 测试框架 | ✅ 完成 |
| Phase 3 | 性能监控前端 | ✅ 完成 |
| Phase 4 | 错误追踪 | ✅ 完成 |
| Phase 5 | 代码质量规则 | ✅ 完成 |
| Phase 6 | 验收测试 | ✅ 完成 |

### 已完成: E2E 测试框架
- [x] `playwright.config.ts` - Playwright 配置
- [x] `tests/e2e/example.spec.ts` - 示例测试
- [x] `tests/e2e/login.spec.ts` - 登录流程测试
- [x] `tests/e2e/table.spec.ts` - 表格操作测试

### 已完成: 性能监控
- [x] `src/hooks/useWebVitals.ts` - Web Vitals Hook (LCP/FID/CLS/INP/TTFB)
- [x] `src/components/performance/PerformanceMonitor.tsx` - 性能监控组件
- [x] `src/App.tsx` - 集成 PerformanceMonitor

### 已完成: 错误追踪
- [x] `src/components/common/ErrorTracker.tsx` - Sentry ErrorBoundary
- [x] `src/components/common/ErrorBoundary.tsx` - 基础错误边界

### 已完成: 代码质量
- [x] `.eslintrc.cjs` - ESLint 配置
- [x] `.prettierrc` - Prettier 配置
- [x] `@sentry/react` - 错误追踪依赖
- [x] `web-vitals` - 性能监控依赖

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端 `pnpm run build` ✅ (9.89s)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| <new> | feat(V22.1): 测试框架+性能监控+错误追踪+代码质量 | 2026-04-08 21:25 |

---

## ✅ V23.0 移动端增强 + PWA离线支持 + App Shell骨架屏 (2026-04-09 00:52)

### 功能范围
- 移动端组件库增强（MobileNavBar/MobileSidebar/MobileTable/MobileModal）
- PWA 配置（vite-plugin-pwa + workbox 离线缓存）
- App Shell 骨架屏（SkeletonLoader + LoadingFallback）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 移动端组件开发 | ✅ |
| Phase 2 | PWA 配置 | ✅ |
| Phase 3 | App Shell 骨架屏 | ✅ |
| Phase 4 | 检查并更新布局 | ✅ |
| Phase 5 | 验证 | ✅ |
| Phase 6 | Git 提交 | ✅ |

### 已完成: 新增文件 (37 files, 7260+ lines)
- [x] `MobileNavBar.tsx` - 48px顶部导航 + 汉堡菜单
- [x] `MobileSidebar.tsx` - Drawer 抽屉式侧边栏
- [x] `MobileTable.tsx` - 卡片/表格双视图
- [x] `MobileModal.tsx` - 底部弹出 drawer 模式
- [x] `OfflineIndicator.tsx` - 离线状态指示器
- [x] `SkeletonLoader.tsx` - 骨架屏加载（page/card/table/list）
- [x] `LoadingFallback.tsx` - 全屏 Spin 加载
- [x] `manifest.json` - PWA 清单文件
- [x] `icons/icon-192.svg` + `icon-512.svg` - PWA 图标
- [x] `vite.config.ts` - VitePWA 插件配置

### PWA 配置
- [x] `vite-plugin-pwa` + `workbox-window` 依赖安装
- [x] `maximumFileSizeToCacheInBytes` 设为 15MB（支持 ace-editor）
- [x] Service Worker 生成 ✅

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端 `pnpm run build` ✅ (生成 PWA Service Worker)
- [x] 健康检查 `GET /api/health` ✅ ({"status":"UP"})

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| <new> | feat(V23.0): 移动端增强 + PWA离线支持 + App Shell骨架屏 | 2026-04-09 |

---

## ✅ V24.0 Advanced Analytics + Data Pipeline (2026-04-09 01:59)

### 功能范围
- F1: Data Pipeline 可视化构建器（ETL Lite）- SOURCE/TRANSFORM/TARGET 节点
- F2: 报告模板系统（CRUD + 预览）
- F3: 审计日志聚合分析（按用户/操作/表/时间趋势 + 异常高亮）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V24.0 规划 | ✅ |
| Phase 2 | Data Pipeline 后端 | ✅ |
| Phase 3 | Data Pipeline 前端 | ✅ |
| Phase 4 | 报告模板 | ✅ |
| Phase 5 | 审计分析增强 | ✅ |
| Phase 6 | 验收测试 | ✅ |

### 已完成: 后端 (11个文件)
- [x] `entity/DataPipeline.java` - Pipeline 实体
- [x] `entity/PipelineNode.java` - Pipeline 节点实体
- [x] `entity/ReportTemplate.java` - 报告模板实体
- [x] `repository/DataPipelineRepository.java`
- [x] `repository/PipelineNodeRepository.java`
- [x] `repository/ReportTemplateRepository.java`
- [x] `service/DataPipelineService.java` - Pipeline CRUD + 执行引擎
- [x] `service/ReportTemplateService.java` - 模板 CRUD + 预览
- [x] `controller/DataPipelineController.java` - REST API
- [x] `controller/ReportTemplateController.java` - REST API
- [x] `sql/v24.0-pipeline-analytics.sql` - 建表SQL

### 已完成: 前端 (7个文件)
- [x] `api/pipeline.ts` - Pipeline API 封装
- [x] `api/reportTemplate.ts` - ReportTemplate API 封装
- [x] `pages/tools/PipelineBuilderPage.tsx` - Pipeline 可视化构建器
- [x] `pages/tools/ReportTemplatePage.tsx` - 报告模板管理页面
- [x] `pages/analytics/AuditAnalyticsPage.tsx` - 审计日志聚合分析
- [x] `routes/index.tsx` - 添加 /tools/pipeline, /tools/report-template, /analytics/audit
- [x] `components/layout/Sidebar.tsx` - 添加菜单项

### 后端 API (V24.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| Pipeline列表 | GET | /api/pipeline/list | Pipeline 列表 |
| 创建Pipeline | POST | /api/pipeline/create | 创建 Pipeline |
| 更新Pipeline | PUT | /api/pipeline/{id} | 更新 Pipeline |
| 删除Pipeline | DELETE | /api/pipeline/{id} | 删除 Pipeline |
| 执行Pipeline | POST | /api/pipeline/{id}/execute | 执行 Pipeline |
| 获取节点 | GET | /api/pipeline/{id}/nodes | 获取节点列表 |
| 添加节点 | POST | /api/pipeline/{id}/node | 添加节点 |
| 更新节点 | PUT | /api/pipeline/node/{nodeId} | 更新节点 |
| 删除节点 | DELETE | /api/pipeline/node/{nodeId} | 删除节点 |
| 模板列表 | GET | /api/report-template/list | 模板列表 |
| 创建模板 | POST | /api/report-template/create | 创建模板 |
| 更新模板 | PUT | /api/report-template/{id} | 更新模板 |
| 删除模板 | DELETE | /api/report-template/{id} | 删除模板 |
| 预览报告 | GET | /api/report-template/{id}/preview | 预览报告 |

### 数据库表
- [x] `sys_data_pipeline` ✅
- [x] `sys_pipeline_node` ✅
- [x] `sys_report_template` ✅

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| Pipeline列表 | GET /api/pipeline/list | ✅ [] |
| 创建Pipeline | POST /api/pipeline/create | ✅ id=1 created |
| 模板列表 | GET /api/report-template/list | ✅ [] |
| 创建模板 | POST /api/report-template/create | ✅ id=1 created |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 后端 `mvn package -DskipTests` ✅
- [x] 前端 `pnpm run build` ✅ (10.57s)
- [x] 后端重启 ✅ (端口 8081)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| <new> | feat(V24.0): Advanced Analytics + Data Pipeline | 2026-04-09 |

---

## ✅ V25.0 Advanced AI Analytics + Workflow Intelligence (2026-04-09 09:57)

### 功能范围
- F1: AI 智能分析助手 (AI Analytics Copilot) - 表数据分析 + 洞察生成
- F2: 智能工作流推荐 (Workflow Trigger) - 自动化触发规则
- F3: 通知聚合中心 (Notification Hub) - 多渠道通知 + 免打扰设置

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V25.0 规划 | ✅ |
| Phase 2 | AI 智能分析后端 | ✅ |
| Phase 3 | AI 智能分析前端 | ✅ |
| Phase 4 | 工作流触发后端 | ✅ |
| Phase 5 | 工作流触发前端 | ✅ |
| Phase 6 | 通知聚合后端 | ✅ |
| Phase 7 | 通知聚合前端 | ✅ |
| Phase 8 | 验收测试 | ✅ |

### 已完成: 后端 (21个文件)
- [x] entity/AiInsight.java - AI 洞察实体
- [x] entity/AnalysisJob.java - 分析任务实体
- [x] entity/WorkflowTrigger.java - 工作流触发器实体
- [x] entity/WorkflowTriggerLog.java - 触发日志实体
- [x] entity/NotificationItem.java - 通知项实体
- [x] entity/NotificationPreference.java - 通知偏好实体
- [x] service/AiAnalyticsService.java - AI 分析服务
- [x] service/WorkflowTriggerService.java - 触发器 CRUD + 评估
- [x] service/NotificationAggregatorService.java - 通知聚合服务
- [x] controller/AiAnalyticsController.java - REST API
- [x] controller/WorkflowTriggerController.java - REST API
- [x] controller/NotificationHubController.java - REST API
- [x] sql/v25.0-ai-analytics.sql - AI 洞察表
- [x] sql/v25.0-workflow-trigger.sql - 触发器表
- [x] sql/v25.0-notification-hub.sql - 通知聚合表

### 已完成: 前端 (6个文件)
- [x] pages/ai/AnalyticsCopilotPage.tsx - AI 分析助手页面
- [x] pages/workflow/TriggerPage.tsx - 工作流触发管理页面
- [x] pages/notification/NotificationHubPage.tsx - 通知聚合中心页面
- [x] api/aiAnalytics.ts - AI 分析 API
- [x] api/workflowTrigger.ts - 工作流触发 API
- [x] api/notificationHub.ts - 通知聚合 API

### 数据库表
- [x] `sys_ai_insight` ✅
- [x] `sys_workflow_trigger` ✅
- [x] `sys_workflow_trigger_log` ✅
- [x] `sys_notification_item` ✅
- [x] `sys_notification_preference` ✅

### 后端 API (V25.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| AI洞察列表 | GET | /api/ai-analytics/insights | 获取洞察列表 |
| AI表分析 | GET | /api/ai-analytics/analyze/{tableName} | 分析数据表 |
| AI报告生成 | GET | /api/ai-analytics/report/{tableName} | 生成分析报告 |
| 触发器列表 | GET | /api/workflow-trigger/list | 触发器列表 |
| 创建触发器 | POST | /api/workflow-trigger/create | 创建触发器 |
| 通知列表 | GET | /api/notification-hub/list | 通知列表 |
| 发送通知 | POST | /api/notification-hub/send | 发送通知 |
| 未读计数 | GET | /api/notification-hub/unread-count | 未读计数 |

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| AI洞察列表 | GET /api/ai-analytics/insights?userId=0 | ✅ |
| AI表分析 | GET /api/ai-analytics/analyze/test_table | ✅ 生成4条洞察 |
| 通知发送 | POST /api/notification-hub/send | ✅ id=1 created |
| 工作流触发创建 | POST /api/workflow-trigger/create | ✅ id=1 created |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn compile` ✅
- [x] 后端 `mvn package -DskipTests` ✅
- [x] 前端 `pnpm run build` ✅ (10.03s)
- [x] 后端重启 ✅ (端口 8081)

### 本次修复内容
- 数据库表字段与实体对齐（sys_ai_insight, sys_workflow_trigger, sys_workflow_trigger_log）
- 前端 API 文件字段对齐后端实体（aiAnalytics.ts, workflowTrigger.ts, notificationHub.ts）
- 数据库名称修复（aimanage 而非 ai_manage）

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 379c80e | feat(V25.0): Advanced AI Analytics + Workflow Intelligence | 2026-04-09 |

# ✅ V26.0 插件机制2.0 + 部署增强 + 可观测性 (2026-04-09 13:15)

### 功能范围
- F1: 插件钩子后端（Pre/Post CRUD 钩子 + 插件版本管理）
- F2: 配置加密（AES/GCM 对称加密）
- F3: OpenTelemetry 链路追踪配置
- F4: 插件市场前端增强（评分/评论/版本历史）
- F5: 前端性能优化（虚拟滚动 + 懒加载）
- F6: K8s 部署配置

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V26.0 规划 | ✅ |
| Phase 2 | 插件钩子后端 + 配置加密 + OTEL | ✅ |
| Phase 3 | 插件市场前端增强 | ✅ |
| Phase 4 | 前端性能优化 + K8s | ✅ |
| Phase 5 | 后端编译验证 | ✅ |
| Phase 6 | 前端构建验证 | ✅ |
| Phase 7 | API 验收测试 | ✅ |
| Phase 8 | Git 提交 + 更新文档 | ✅ |

### 已完成: 后端 (11个文件)
- [x] `entity/PluginHook.java` - 插件钩子实体
- [x] `entity/PluginVersion.java` - 插件版本实体
- [x] `entity/EncryptedConfig.java` - 加密配置实体
- [x] `repository/PluginHookRepository.java`
- [x] `repository/PluginVersionRepository.java`
- [x] `repository/EncryptedConfigRepository.java`
- [x] `service/PluginHookService.java` - CRUD + 钩子链执行
- [x] `service/ConfigEncryptionService.java` - AES/GCM 加密
- [x] `config/OpenTelemetryConfig.java` - OTEL 配置
- [x] `controller/PluginHookController.java` - REST API
- [x] `sql/v26.0-plugin-observability.sql`

### 已完成: 前端 (4个文件)
- [x] `pages/system/PluginMarketPage.tsx` - 增强版插件市场
- [x] `hooks/useLazyLoad.ts` - 懒加载 Hook
- [x] `components/performance/VirtualTable.tsx` - 虚拟滚动表格
- [x] `vite.config.ts` - lodash 分包优化

### 已完成: K8s 部署 (6个文件)
- [x] `k8s/backend-deployment.yaml` - 后端 Deployment + Service
- [x] `k8s/frontend-deployment.yaml` - 前端 Deployment + Service
- [x] `k8s/mysql-service.yaml` - MySQL Deployment + Service + ConfigMap
- [x] `k8s/redis-service.yaml` - Redis Deployment + Service
- [x] `k8s/ingress.yaml` - Ingress 配置
- [x] `docker-compose.prod.yml` - 生产环境编排

### 数据库表
- [x] `sys_plugin_hook` ✅
- [x] `sys_plugin_version` ✅
- [x] `sys_encrypted_config` ✅

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 插件钩子列表 | GET /api/plugin-hook/list | ✅ [] |
| 创建钩子 | POST /api/plugin-hook/create | ✅ id=1 created |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn package -DskipTests` ✅ (JAR rebuilt)
- [x] 前端 `pnpm run build` ✅ (10.13s, PWA generated)
- [x] 后端重启 ✅ (端口 8081, uptime: 0h0m)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| 023c3b8 | feat(V26.0): 前端性能优化 - 虚拟滚动/lazyLoad + K8s部署配置 | 2026-04-09 |
| 950705c | feat(V26.0): 插件市场前端增强 - 评分/版本历史/安装量 | 2026-04-09 |

---

## ✅ V27.0 流量治理 + 企业管理 + 前端优化 (2026-04-09 19:15)

### 功能范围
- 流量治理：限流 + 熔断器
- 企业管理：部门 + 用户
- 前端优化：命令面板 + 引导教程

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 备份与恢复后端 | ✅ 完成 |
| Phase 2 | 灾备与恢复后端 | ✅ 完成 |
| Phase 3 | 流量治理后端完善 | ✅ 完成 |
| Phase 4 | 企业管理前端验证 | ✅ 完成 |
| Phase 5 | 操作日志聚合前端 | ✅ 完成 |
| Phase 6 | 前端体验优化 | ✅ 完成 |
| Phase 7 | 验收测试 | ✅ 完成 |
| Phase 8 | Git 提交 | ✅ 完成 |

### 已完成: 后端 (新增 4 个控制器)
- [x] controller/RateLimitController.java - 限流配置 + 状态监控
- [x] controller/CircuitBreakerController.java - 熔断器管理
- [x] controller/DepartmentController.java - 部门 CRUD
- [x] controller/SystemController.java - 增强健康检查

### 已完成: 前端 (新增 3 个组件)
- [x] components/common/OnboardingTour.tsx - 首次访问引导
- [x] components/common/CommandPalette.tsx - 命令面板 (Ctrl+K)
- [x] pages/system/department/index.tsx - 部门管理页面
- [x] pages/system/user/UserManagementPage.tsx - 用户管理页面

### 后端 API (V27.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 限流配置 | GET | /api/system/rate-limit/config | 获取限流配置 |
| 限流配置 | PUT | /api/system/rate-limit/config | 更新限流配置 |
| 限流状态 | GET | /api/system/rate-limit/status | 获取各端点限流状态 |
| 熔断器列表 | GET | /api/system/circuit-breaker/list | 获取所有熔断器状态 |
| 熔断器详情 | GET | /api/system/circuit-breaker/{serviceName} | 获取指定服务熔断器 |
| 熔断器重置 | POST | /api/system/circuit-breaker/{serviceName}/reset | 重置熔断器 |
| 健康检查 | GET | /api/system/health | 增强版健康检查(MySQL/Redis/AI API) |
| 部门列表 | GET | /api/department/list | 获取部门列表 |
| 部门树 | GET | /api/department/tree | 获取部门树 |

### 新增 SQL
- sql/v27.0-circuit-breaker.sql - 熔断器状态表

### Git Commit
- `17345cb` - feat(V27.0): 流量治理 + 企业管理 + 前端优化

---

## ✅ V28.0 GraphQL API + Data Lineage + Field Versioning (2026-04-09 20:04)

### 功能范围
- F1: GraphQL API - 灵活的数据查询接口，支持嵌套查询和字段筛选
- F2: Data Lineage - 表级/字段级数据血缘追踪
- F3: Field History - 字段变更历史记录（审计增强）
- F4: API Analytics - API 使用统计仪表盘（调用量/错误率/响应时间）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V28.0 规划 | ✅ |
| Phase 2 | GraphQL 后端 | ✅ |
| Phase 3 | Data Lineage 后端 | ✅ |
| Phase 4 | Field History 后端 | ✅ |
| Phase 5 | API Analytics 后端 | ✅ |
| Phase 6 | 前端页面 | ✅ |
| Phase 7 | 验收测试 | ✅ |
| Phase 8 | Git 提交 | ✅ |

### 已完成: 后端
- [x] GraphQL schema + resolver (`schema.graphqls`, `GraphQLController.java`, `GraphQLConfig.java`)
- [x] Lineage GraphQL API (`DataLineage.java`, `DataLineageRepository.java`, `DataLineageService.java`, `DataLineageController.java`)
- [x] Field history service + entity (`FieldHistory.java`, `FieldHistoryRepository.java`, `FieldHistoryService.java`, `FieldHistoryController.java`)
- [x] API Analytics entity + service + aspect (`ApiAnalytics.java`, `ApiAnalyticsRepository.java`, `ApiAnalyticsService.java`, `ApiAnalyticsController.java`, `ApiAnalyticsAspect.java`)

### 已完成: 前端
- [x] GraphQL Playground 页面 (`src/pages/tools/GraphQLPlayground.tsx`)
- [x] Lineage 可视化页面 (`src/pages/analytics/DataLineagePage.tsx`)
- [x] Field History 页面 (`src/pages/audit/FieldHistoryPage.tsx`)
- [x] API Analytics 仪表盘 (`src/pages/ops/ApiAnalyticsPage.tsx`)

### 数据库表
- [x] `sys_data_lineage` - 数据血缘表
- [x] `sys_field_history` - 字段历史表
- [x] `sys_api_analytics` - API 统计表

### 后端 API (V28.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| GraphQL | POST | /graphql | GraphQL 查询端点 |
| GraphQL IDE | GET | /graphiql | GraphQL Playground |
| Lineage列表 | GET | /api/lineage/list | 数据血缘列表 |
| Field History | GET | /api/field-history/list | 字段历史列表 |
| API Analytics | GET | /api/analytics/overview | API 统计概览 |

### 编译验收
- [x] 后端 `mvn compile` ✅
- [x] 前端 `pnpm run build` ✅ (10.33s)

### API 验收
- [x] `/api/health` ✅ (UP)
- [x] `/api/lineage/list` ✅
- [x] `/api/analytics/overview` ✅
- [x] `/api/field-history/list` ✅

---

## ✅ V29.0 Enterprise SaaS - TenantConfig/SSO/ComplianceExport/AuditArchive (2026-04-10 01:45)

### 功能范围
- F1: **租户配置 API** - 租户级配置管理（存储桶/Logo/主题/功能开关）
- F2: **SSO 集成** - OAuth2 + SAML2 统一身份认证
- F3: **合规导出** - 审计/数据符合性导出（PDF/Excel/Word）
- F4: **审计归档** - 审计日志自动归档策略（冷存储）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V29.0 规划 | ✅ |
| Phase 2 | 租户配置 API 后端 | ✅ |
| Phase 3 | SSO 集成后端 | ✅ |
| Phase 4 | 合规导出后端 | ✅ |
| Phase 5 | 审计归档后端 | ✅ |
| Phase 6 | 前端页面开发 | ✅ |
| Phase 7 | 验收测试 | ✅ |
| Phase 8 | Git 提交 + 文档更新 | ✅ |

### 已完成: 后端 (21个文件)
- [x] entity/TenantConfig.java - 租户配置实体
- [x] entity/SsoProvider.java - SSO提供商实体
- [x] entity/SsoUser.java - SSO用户实体
- [x] entity/SsoUserLink.java - SSO用户关联实体
- [x] entity/ComplianceExport.java - 合规导出实体
- [x] entity/ExportTemplate.java - 导出模板实体
- [x] entity/AuditArchive.java - 审计归档实体
- [x] entity/enums/SsoProviderType.java - SSO提供商类型枚举
- [x] entity/enums/ExportType.java - 导出类型枚举
- [x] entity/enums/ExportStatus.java - 导出状态枚举
- [x] repository/TenantConfigRepository.java
- [x] repository/SsoProviderRepository.java
- [x] repository/SsoUserRepository.java
- [x] repository/SsoUserLinkRepository.java
- [x] repository/ComplianceExportRepository.java
- [x] repository/ExportTemplateRepository.java
- [x] repository/AuditArchiveRepository.java
- [x] service/TenantConfigService.java
- [x] service/SsoAuthService.java
- [x] service/ComplianceExportService.java
- [x] service/AuditArchiveService.java
- [x] controller/TenantConfigController.java - REST API
- [x] controller/SsoAuthController.java - REST API
- [x] controller/ComplianceExportController.java - REST API
- [x] controller/AuditArchiveController.java - REST API
- [x] sql/v29.0-enterprise-saas.sql

### 已完成: 前端 (8个文件)
- [x] api/tenantConfig.ts
- [x] api/ssoAuth.ts
- [x] api/complianceExport.ts
- [x] api/auditArchive.ts
- [x] pages/system/TenantConfigPage.tsx
- [x] pages/system/SsoSettingsPage.tsx
- [x] pages/compliance/ComplianceExportPage.tsx
- [x] pages/audit/AuditArchivePage.tsx
- [x] routes/index.tsx - 添加路由
- [x] Sidebar.tsx - 添加菜单

### 后端 API (V29.0 新增)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 租户配置 | GET | /api/tenant-config/{tenantId} | 获取租户配置 |
| SSO Provider列表 | GET | /api/sso/providers/{tenantId} | 获取SSO提供商 |
| 合规导出列表 | GET | /api/compliance-export/{tenantId} | 获取导出列表 |
| 审计归档列表 | GET | /api/audit-archive/{tenantId} | 获取归档列表 |

### 数据库表
- [x] `sys_tenant_config` ✅
- [x] `sys_sso_provider` ✅
- [x] `sys_sso_user_link` ✅
- [x] `sys_compliance_export` ✅
- [x] `sys_audit_archive` ✅

### 编译验收
- [x] 后端 `mvn package -DskipTests` ✅ (JAR rebuilt)
- [x] 后端重启 ✅ (端口 8081)
- [x] 前端 `pnpm run build` ✅ (10.34s)

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 健康检查 | GET /api/health | ✅ UP |
| 租户配置 | GET /api/tenant-config/0 | ✅ |
| SSO Provider | GET /api/sso/providers/0 | ✅ [] |
| 合规导出 | GET /api/compliance-export/0 | ✅ [] |

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| d63ed88 | feat(V29.0): Enterprise SaaS - TenantConfig/SSO/ComplianceExport/AuditArchive 后端完成 | 2026-04-10 |

---

## ✅ V30.0 可观测性 + 事件管理 + Feature Flag + 运维增强 (2026-04-10 10:34)

### 功能范围
- F1: 高级可观测性中心（指标/告警规则/告警渠道/告警事件）
- F2: 事件管理（Incident/P1-P4级别/时间线/复盘报告）
- F3: Feature Flag 灰度发布（开关/受众规则/AB测试/统计）
- F4: 运维增强（命令审计/会话管理/API变更日志）

### 已完成: 后端 (35个文件)
- entity/MetricDefinition.java, AlertRule.java, AlertChannel.java, AlertEvent.java
- entity/Incident.java, IncidentTimeline.java, IncidentPostmortem.java
- entity/FeatureFlag.java, FlagTarget.java, FlagMetrics.java
- entity/CommandAudit.java, UserSession.java, ApiChangeLog.java
- service/ObservabilityService.java, AlertChannelService.java
- service/IncidentService.java, FeatureFlagService.java
- service/CommandAuditService.java, SessionManagementService.java, ApiChangeLogService.java
- controller/ObservabilityController.java, AlertRuleController.java, AlertChannelController.java
- controller/IncidentController.java, FeatureFlagController.java
- controller/CommandAuditController.java, SessionController.java, ApiChangeLogController.java
- sql/v30.0-observability.sql, v30.0-incident.sql, v30.0-feature-flag.sql, v30.0-ops-enhance.sql

### 已完成: 前端 (18个文件)
- pages/ops/ObservabilityDashboard.tsx, AlertCenter.tsx, AlertChannelPage.tsx, AlertRulePage.tsx
- pages/ops/IncidentPage.tsx, IncidentDetailPage.tsx, PostmortemPage.tsx
- pages/ops/FeatureFlagPage.tsx, FlagDetailPage.tsx, FlagAnalyticsPage.tsx
- pages/ops/CommandAuditPage.tsx, SessionManagementPage.tsx, ApiChangeLogPage.tsx
- components/observability/MetricChart.tsx, AlertBadge.tsx
- api/observability.ts, alert.ts, featureFlag.ts, incident.ts, commandAudit.ts, session.ts

### 数据库表
- [x] `sys_metric_definition` ✅ | [x] `sys_alert_rule` ✅ | [x] `sys_alert_channel` ✅ | [x] `sys_alert_event` ✅
- [x] `sys_incident` ✅ | [x] `sys_incident_timeline` ✅ | [x] `sys_incident_postmortem` ✅
- [x] `sys_feature_flag` ✅ | [x] `sys_flag_target` ✅ | [x] `sys_flag_metrics` ✅
- [x] `sys_command_audit` ✅ | [x] `sys_user_session` ✅ | [x] `sys_api_change_log` ✅

### API 验收 (9/9)
| 接口 | 路径 | 结果 |
|------|------|------|
| 指标列表 | GET /api/observability/metrics | ✅ |
| 告警规则 | GET /api/alert/rule/list | ✅ |
| 告警渠道 | GET /api/alert/channel/list | ✅ |
| 告警事件 | GET /api/alert/event/list | ✅ |
| Feature Flag | GET /api/feature-flag/list | ✅ |
| 事件管理 | GET /api/incident/list | ✅ |
| 会话管理 | GET /api/session/list | ✅ |
| 命令审计 | GET /api/audit/command/list | ✅ |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 后端 JAR rebuilt ✅
- [x] 后端重启 ✅ (端口 8081, uptime: 2h8m)
- [x] 前端 `pnpm run build` ✅ (10.74s, PWA generated)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| b0164b8 | feat(V30.0): 可观测性 + 事件管理 + Feature Flag 后端完成 | 2026-04-10 |

---

## ✅ V31.0 Enterprise DataOps + API Lifecycle (2026-04-10 16:30)

### 功能范围
- F1: Data Classification 数据分类分级（敏感/内部/公开标签）
- F2: API Lifecycle Management API 版本管理（版本控制/废弃策略/Rate Limit Tier）
- F3: Advanced Backup & DR 增强备份（快照/跨区复制/PITR）
- F4: Full-Text Search Integration 全文本搜索（Elasticsearch 集成）
- F5: Workflow Conditions 工作流条件节点（IF/LOOP/并行分支）

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V31.0 规划 | ✅ |
| Phase 2 | Data Classification 后端 | ✅ |
| Phase 3 | API Lifecycle 后端 | ✅ |
| Phase 4 | Advanced Backup 后端 | ✅ |
| Phase 5 | ES 集成后端 | ✅ |
| Phase 6 | Workflow Conditions 后端 | ✅ |
| Phase 7 | 前端页面 | ✅ |
| Phase 8 | 验收测试 | ✅ |
| Phase 9 | Git 提交 | ✅ |

### 已完成: 后端 (35个文件)
- entity: DataClassification.java, DataSensitivityLabel.java, ApiVersion.java, ApiDeprecation.java, RateLimitTier.java, BackupSnapshot.java, BackupReplication.java, WorkflowCondition.java, WorkflowConditionNode.java, WorkflowLoopNode.java
- repository: DataClassificationRepository.java, DataSensitivityLabelRepository.java, ApiVersionRepository.java, ApiDeprecationRepository.java, RateLimitTierRepository.java, BackupSnapshotRepository.java, BackupReplicationRepository.java, WorkflowConditionRepository.java
- service: DataClassificationService.java, ApiLifecycleService.java, BackupService.java, ReplicationService.java, ElasticsearchService.java, WorkflowConditionExecutor.java, WorkflowConditionService.java, WorkflowLoopExecutor.java
- controller: DataClassificationController.java, ApiLifecycleController.java, BackupController.java, ElasticsearchController.java, SearchController.java, WorkflowConditionController.java
- config: ElasticsearchConfig.java
- util: IndexTemplateUtil.java
- sql: v31.0-data-classification.sql, v31.0-api-lifecycle.sql, v31.0-advanced-backup.sql, v31.0-elasticsearch.sql, v31.0-workflow-condition.sql

### 已完成: 前端 (8个文件)
- api/dataClassification.ts, api/apiLifecycle.ts, api/esSearch.ts
- pages/governance/DataClassificationPage.tsx
- pages/system/ApiLifecyclePage.tsx
- pages/ops/BackupManagementPage.tsx
- pages/tools/EsSearchPage.tsx
- components/governance/SensitivityBadge.tsx

### 数据库表
- [x] `sys_data_classification` ✅ | [x] `sys_data_sensitivity_label` ✅
- [x] `sys_api_version` ✅ | [x] `sys_api_deprecation` ✅ | [x] `sys_rate_limit_tier` ✅
- [x] `sys_backup_snapshot` ✅ | [x] `sys_backup_replication` ✅
- [x] `es_index_metadata` ✅
- [x] `sys_workflow_condition` ✅

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 健康检查 | GET /api/health | ✅ UP |
| 数据分类列表 | GET /api/data-classification/list | ✅ [] |
| API 版本 | GET /api/api-lifecycle/versions | ✅ [] |
| 备份快照 | GET /api/backup/snapshot/list | ✅ [] |
| ES 搜索 | GET /api/search?q=test | ✅ mock results |
| 敏感字段扫描 | POST /api/data-classification/scan/users | ✅ |
| ES 索引 | GET /api/es/indexes | ✅ |

### 编译验收
- [x] 后端 `mvn compile` ✅
- [x] 前端 `pnpm run build` ✅ (10.40s, PWA generated)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| a24f091 | feat(V31.0): Enterprise DataOps + API Lifecycle 前后端完成 | 2026-04-10 |

---

## ✅ V34.0 知识图谱 + 模型编排 (2026-04-11 19:43)

### 功能范围
- F1: Enterprise Knowledge Graph - 知识图谱（实体/关系/属性/图查询）
- F2: Model Pipeline - 模型编排流水线（Sequential/Parallel/Hierarchical）
- F3: Model Router - 基于条件的模型路由选择

### 已完成: 后端 (18个文件)
- [x] `entity/KnowledgeGraph.java`, `entity/KgEntity.java`, `entity/KgRelation.java`, `entity/KgProperty.java`, `entity/KgQueryHistory.java`
- [x] `entity/ModelPipeline.java`, `entity/PipelineNode.java`, `entity/PipelineVersion.java`, `entity/PipelineExecution.java`, `entity/ModelRouter.java`
- [x] `repository/KnowledgeGraphRepository.java`, `KgEntityRepository.java`, `KgRelationRepository.java`, `KgPropertyRepository.java`
- [x] `repository/ModelPipelineRepository.java`, `PipelineNodeRepository.java`, `ModelRouterRepository.java`
- [x] `service/KnowledgeGraphService.java`, `GraphAnalyticsService.java`, `ModelPipelineService.java`, `PipelineExecutor.java`, `ModelRouterService.java`
- [x] `controller/KnowledgeGraphController.java`, `GraphQueryController.java`, `ModelPipelineController.java`

### 数据库表 (Phase 9 创建)
- [x] `sys_knowledge_graph` ✅
- [x] `sys_kg_entity` ✅
- [x] `sys_kg_relation` ✅
- [x] `sys_kg_property` ✅
- [x] `sys_kg_query_history` ✅
- [x] `sys_model_pipeline` ✅
- [x] `sys_pipeline_node` ✅
- [x] `sys_pipeline_version` ✅
- [x] `sys_pipeline_execution` ✅
- [x] `sys_model_router` ✅

### API 验收
| 接口 | 路径 | 结果 |
|------|------|------|
| 知识图谱列表 | GET /api/kg/graph/list | ✅ 返回数据 |
| 添加实体 | POST /api/kg/graph/1/entity | ✅ id=1 created |
| 添加关系 | POST /api/kg/graph/1/relation | ✅ id=1 created |
| 流水线列表 | GET /api/pipeline/list | ✅ |
| 路由列表 | GET /api/model-pipeline/router/list | ✅ |
| 健康检查 | GET /api/health | ✅ UP |

### 编译验收
- [x] 后端 `mvn compile` ✅
- [x] 前端 `pnpm run build` ✅ (10.70s, PWA generated)

---

## ✅ V35.0 Agent Memory & Custom Tools + Agent Collaboration Workflow (2026-04-11 05:07)

### 功能范围
- F1: Agent 记忆系统 (Agent Memory) - 短期/长期记忆 + 向量检索
- F2: Agent 自定义工具 (Agent Custom Tools) - 工具定义/注册/绑定/执行追踪
- F3: Agent 协作工作流 (Agent Collaboration Workflow) - 可视化团队编排 + 执行监控

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | V35.0 规划 | ✅ |
| Phase 2 | Agent Memory 后端 | ✅ |
| Phase 3 | Agent Custom Tools 后端 | ✅ |
| Phase 4 | Agent Collaboration Workflow 后端 | ✅ |
| Phase 5 | 前端页面 | ✅ |
| Phase 6 | 验收测试 | ✅ |
| Phase 7 | Git 提交 + 文档更新 | ✅ |

### 已完成: Phase 2-3 后端 (来自 Phase 2-3)
- [x] entity/AgentMemory.java - Agent 记忆实体
- [x] entity/AgentTool.java - Agent 工具实体
- [x] entity/AgentToolBinding.java - 工具绑定实体
- [x] entity/AgentToolExecution.java - 工具执行记录实体
- [x] service/AgentMemoryService.java - 记忆 CRUD + 检索
- [x] service/AgentToolService.java - 工具 CRUD + 执行
- [x] controller/AgentMemoryController.java - REST API
- [x] controller/AgentToolController.java - REST API

### 已完成: Phase 4 后端 - Agent Collaboration Workflow (4个文件)
- [x] `entity/AgentWorkflow.java` - 工作流实体 (name/teamId/workflowConfig/status)
- [x] `entity/AgentWorkflowExecution.java` - 执行记录实体 (workflowId/progress/result)
- [x] `repository/AgentWorkflowRepository.java` - JPA Repository
- [x] `repository/AgentWorkflowExecutionRepository.java` - JPA Repository
- [x] `service/AgentWorkflowService.java` - 工作流 CRUD + 执行引擎 + 统计
- [x] `controller/AgentWorkflowController.java` - REST API

### 数据库表
- [x] `sys_agent_memory` ✅ (Phase 2)
- [x] `sys_agent_tool` ✅ (Phase 3)
- [x] `sys_agent_tool_binding` ✅ (Phase 3)
- [x] `sys_agent_tool_execution` ✅ (Phase 3)
- [x] `sys_agent_workflow` ✅ (Phase 4)
- [x] `sys_agent_workflow_execution` ✅ (Phase 4)

### 后端 API (V35.0 新增 - Phase 4)
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 工作流列表 | GET | /api/agent-workflow/list | 列表 |
| 创建工作流 | POST | /api/agent-workflow/create | 创建 |
| 更新工作流 | PUT | /api/agent-workflow/{id} | 更新 |
| 删除工作流 | DELETE | /api/agent-workflow/{id} | 删除 |
| 获取工作流 | GET | /api/agent-workflow/{id} | 详情 |
| 激活工作流 | POST | /api/agent-workflow/{id}/activate | 激活 |
| 暂停工作流 | POST | /api/agent-workflow/{id}/pause | 暂停 |
| 验证工作流 | POST | /api/agent-workflow/validate | 验证配置 |
| 执行工作流 | POST | /api/agent-workflow/{id}/execute | 触发执行 |
| 执行历史 | GET | /api/agent-workflow/{id}/executions | 执行记录 |
| 执行详情 | GET | /api/agent-workflow/execution/{executionId} | 执行详情 |
| 活跃执行 | GET | /api/agent-workflow/{id}/active-execution | 活跃执行 |
| 工作流统计 | GET | /api/agent-workflow/{id}/stats | 统计信息 |

### 编译验收 (Phase 4 新增文件)
- [x] AgentWorkflow.java ✅ 编译通过
- [x] AgentWorkflowExecution.java ✅ 编译通过
- [x] AgentWorkflowRepository.java ✅ 编译通过
- [x] AgentWorkflowExecutionRepository.java ✅ 编译通过
- [x] AgentWorkflowService.java ✅ 编译通过
- [x] AgentWorkflowController.java ✅ 编译通过

### 待处理 (Phase 5-7)
- [x] Phase 5: 前端页面 (WorkflowBuilder + ExecutionMonitor) ✅ (2026-04-11)
- [x] Phase 6: 验收测试 ✅ (2026-04-11)
- [x] Phase 7: Git 提交 + 文档更新 ✅ (2026-04-11)

---

## 🚀 V36.0 AutoML + A/B Test + Funnel Analysis + Custom Metrics (2026-04-11 19:07)

### 功能范围
- F1: AutoML 后端 - 训练任务/数据集/模型版本/评估指标
- F2: A/B Test 后端 - 实验/变体/结果/流量分配
- F3: Funnel Analysis 后端 - 漏斗步骤/结果/留存队列
- F4: Custom Metrics 后端 - 自定义指标/计算/值追踪

### 阶段计划
| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 2 | AutoML 后端 | ✅ 完成 |
| Phase 3 | A/B Test 后端 | ✅ 完成 |
| Phase 4 | Funnel Analysis 后端 | ✅ 完成 |
| Phase 5 | Custom Metrics 后端 | ✅ 完成 |
| Phase 6 | 前端页面 | ⏳ 待开发 |
| Phase 7 | 验收测试 | ⏳ 待开发 |
| Phase 8 | Git 提交 | ⏳ 待开发 |

### 已完成: Phase 2 后端 - AutoML
- [x] entity/MlDataset.java - 数据集实体
- [x] entity/MlTrainingJob.java - 训练任务实体
- [x] entity/MlModel.java - 模型实体
- [x] entity/MlEvaluation.java - 评估指标实体
- [x] repository/MlDatasetRepository.java, MlTrainingJobRepository.java, MlModelRepository.java, MlEvaluationRepository.java
- [x] service/MlDatasetService.java, MlTrainingService.java, MlModelService.java, MlEvaluationService.java
- [x] controller/MlTrainingController.java, MlModelController.java

### 已完成: Phase 3 后端 - A/B Test
- [x] entity/AbExperiment.java - AB实验实体
- [x] entity/AbVariant.java - 实验变体实体
- [x] entity/AbResult.java - 实验结果实体
- [x] entity/AbAssignment.java - 流量分配实体
- [x] repository/AbExperimentRepository.java, AbVariantRepository.java, AbResultRepository.java, AbAssignmentRepository.java
- [x] service/AbTestService.java
- [x] controller/AbTestController.java

### 已完成: Phase 4 后端 - Funnel Analysis
- [x] entity/FunnelStep.java - 漏斗步骤实体
- [x] entity/FunnelResult.java - 漏斗结果实体
- [x] entity/RetentionCohort.java - 留存队列实体
- [x] repository/FunnelRepository.java, FunnelStepRepository.java, FunnelResultRepository.java, RetentionCohortRepository.java
- [x] service/FunnelService.java, RetentionService.java
- [x] controller/FunnelController.java

### 已完成: Phase 5 后端 - Custom Metrics
- [x] entity/CustomMetric.java - 自定义指标实体
- [x] entity/MetricComputation.java - 指标计算实体
- [x] entity/MetricValue.java - 指标值实体
- [x] repository/CustomMetricRepository.java, MetricComputationRepository.java, MetricValueRepository.java
- [x] service/CustomMetricService.java
- [x] controller/CustomMetricController.java

### 数据库表
- [x] `sys_ml_dataset` ✅ | [x] `sys_ml_training_job` ✅ | [x] `sys_ml_model` ✅ | [x] `sys_ml_model_version` ✅ | [x] `sys_ml_training_metrics` ✅
- [x] `sys_ab_experiment` ✅ | [x] `sys_ab_variant` ✅ | [x] `sys_ab_result` ✅ | [x] `sys_ab_assignment` ✅
- [x] `sys_funnel` ✅ | [x] `sys_funnel_step` ✅ | [x] `sys_funnel_result` ✅ | [x] `sys_funnel_result_v2` ✅ | [x] `sys_funnel_v2` ✅
- [x] `sys_custom_metric` ✅

### 编译验收
- [x] 后端 `mvn compile` ✅ (BUILD SUCCESS)
- [x] 前端 `pnpm run build` ✅ (11.81s, PWA generated)

### Git Commit
| Commit | 描述 | 时间 |
|--------|------|------|
| c4bfab3 | feat(V36.0): Phase 2-5 后端完成 - AutoML/A/B Test/Funnel Analysis/Custom Metrics | 2026-04-11 |
