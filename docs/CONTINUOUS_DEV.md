# 持续开发任务

## 状态
- **当前版本:** V6.0 ✅ 完成 (2026-04-06 08:15)
- **下个版本:** 待规划
- **上次执行:** 2026-04-05 21:54 (cron)
- **本次执行:** 2026-04-06 08:05 (cron)
- **检查结果:** V6.0 ✅ 全部完成 (23 files, 1464+ lines)
- **代码扫描:** 发现 12 个 TODO（均为后续增强点，非阻塞）

## 版本计划
```
V1.0 ✅ → V1.1 ✅ → V2.0 ✅ → V2.1 ✅ → V3.0 ✅ → V3.1 ✅ → M3.2 ✅ → M3.3 ✅ → M3.4 ✅ → M3.5 ✅ → M3.6 ✅ → M3.7 ✅ → V3.8 ✅ → V4.0 ✅ → V5.0 ✅ → V6.0 ✅ → V7.0 🚧
```

## 🚀 服务状态

| 服务 | 端口 | 状态 |
|------|------|------|
| MySQL | 3307 | ✅ Running (Docker) |
| 后端 | 8081 | ✅ Running |
| 前端 | 5173 | ✅ Running |
| AI API | 5337 | ✅ Running (New-API) |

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
| 2e7fd8e | feat(V6.0): 运维中心 - 定时任务/通知/导出/健康检查 | 2026-04-06 08:15 |
| f4518c4 | docs: 更新 V5.0 完成状态 | 2026-04-06 |
| c2c859a | feat(V5.0): 插件市场 + 页面模板中心后端API | 2026-04-05 20:28 |
| ea2efcf | docs: V4.0 完成标记 + 验证结果更新 | 2026-04-05 |
| 88e9167 | refactor(V4.0): rename listAuditLog -> auditLog | 2026-04-05 |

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
