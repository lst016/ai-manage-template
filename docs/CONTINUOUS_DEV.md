# 持续开发任务

## 状态
- **当前版本:** V5.0 ✅ 完成 (2026-04-05 20:28)
- **下个版本:** 待规划
- **上次执行:** 2026-04-05 21:54 (cron)
- **本次检查:** 2026-04-05 23:56 (cron)
- **检查结果:** V1.1 ✅，V5.0 ✅ — 全部版本完成，暂无新版本计划
- **代码扫描:** 发现 12 个 TODO（均为后续增强点，非阻塞）

## 版本计划
```
V1.0 ✅ → V1.1 ✅ → V2.0 ✅ → V2.1 ✅ → V3.0 ✅ → V3.1 ✅ → M3.2 ✅ → M3.3 ✅ → M3.4 ✅ → M3.5 ✅ → M3.6 ✅ → M3.7 ✅ → V3.8 ✅ → V4.0 ✅ → V5.0 🚧
```

## 🚀 服务状态

| 服务 | 端口 | 状态 |
|------|------|------|
| MySQL | 3307 | ✅ Running (Docker) |
| 后端 | 8081 | ✅ Running |
| 前端 | 5173 | ✅ Running |
| AI API | 5337 | ✅ Running (New-API) |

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

### 待完成

全部完成 ✅

### 后端 API (新增)

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 租户列表 | GET | /api/tenant/list | 租户管理 |
| 租户详情 | GET | /api/tenant/{id} | 租户详情 |
| 创建租户 | POST | /api/tenant/create | 创建租户 |
| 更新租户 | PUT | /api/tenant/update | 更新租户 |
| 删除租户 | DELETE | /api/tenant/{id} | 删除租户 |
| 角色列表 | GET | /api/role/list | 角色管理 |
| 审计日志 | POST | /api/audit/log/list | 审计日志 |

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

### 后端 API (新增)

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 插件列表 | GET | /api/plugin/list | 插件管理 |
| 插件注册 | POST | /api/plugin/register | 注册插件 |
| 插件更新 | PUT | /api/plugin/{id} | 更新插件 |
| 模板列表 | GET | /api/template/list | 模板市场 |
| 模板创建 | POST | /api/template/create | 创建模板 |
| 模板导入 | POST | /api/template/import | JSON导入 |
| 模板导出 | GET | /api/template/export/{id} | JSON导出 |

## Git 提交记录

| Commit | 描述 | 时间 |
|--------|------|------|
| c2c859a | feat(V5.0): 插件市场 + 页面模板中心后端API | 2026-04-05 20:28 |
| ea2efcf | docs: V4.0 完成标记 + 验证结果更新 | 2026-04-05 |
| 88e9167 | refactor(V4.0): rename listAuditLog -> auditLog | 2026-04-05 |

## 🔴 待修复问题

无

## 验证结果

- [x] 后端架构完成
- [x] SQL schema 完成
- [x] Docker 配置完成
- [x] 编译通过 ✅
- [x] 前端页面 (子代理已全部完成)
- [x] 审计日志 API 正常 (GET /api/audit/log/list ✅)
- [x] 租户 API 正常 (GET /api/tenant/list ✅)
- [x] 角色 API 正常 (GET /api/role/list ✅)
- [x] 后端重启使用 JAR 方式 (非 mvnw)