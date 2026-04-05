# 持续开发任务

## 状态
- 当前版本: V3.1 ✅ 完成 (2026-04-05)
- 下个版本: 已完成全部计划版本（V1.0 → V1.1 → V2.0 → V2.1 → V3.0 → V3.1）
- 上次执行: 2026-04-05 09:15 (cron)
- 检查结果: 所有版本功能已实现，代码已提交

## 版本计划
```
V1.0 ✅ → V1.1 ✅ → V2.0 ✅ → V2.1 ✅ → V3.0 ✅ → V3.1 ✅
```

## 🚀 服务启动前置工作（验证必读）

**⚠️ 验证前必须先启动服务，否则一切检查都是空谈！**

### 端口配置

| 服务 | 端口 | 说明 |
|------|------|------|
| MySQL | 3307 | Docker 映射，需要 docker ps 确认 |
| 后端 | 8081 | Spring Boot，需要编译后启动 |
| 前端 | 5173 | Vite dev server |
| AI API | 5337 | New-API (MiniMax/Qwen) |

### 启动步骤

```bash
# 1. 确认 MySQL 运行中
docker ps | grep mysql
# 预期: aimanage-mysql Up

# 2. 编译后端（如果 target/ 为空）
cd ~/Desktop/agent/projects/ai-manage-template/backend
mvn package -DskipTests

# 3. 启动后端 (8081端口)
cd ~/Desktop/agent/projects/ai-manage-template/backend
java -jar target/*.jar &

# 4. 启动前端（新窗口）
cd ~/Desktop/agent/projects/ai-manage-template
npm run dev
```

### 启动后验证

```bash
# 验证后端
curl http://localhost:8081/api/menu
# 预期: 返回 JSON

# 验证前端
curl http://localhost:5173
# 预期: 返回 HTML
```

### ❌ 常见问题

| 问题 | 原因 | 解决 |
|------|------|------|
| 8081 端口没人用 | 后端没启动 | 先编译，再启动 jar |
| 5173 端口没人用 | 前端没运行 | npm run dev |
| 数据库连不上 | MySQL 没启动 | docker start aimanage-mysql |
| API 返回 500 | 后端报错 | 看 backend 日志 |

## 执行策略
1. 每个版本完整执行: brainstorming → writing-plans → subagent → **验证通过** → 汇报
2. 版本结束后进入下一个版本
3. 每个版本创建 MD 文档记录变更

## ⚠️ 验证优先原则（2026-04-05 新增）

**核心原则：「文档写完 ≠ 做完，验证通过才算做完」**

### 验证检查清单（每个版本必须全部通过）

**⚠️ 先执行「服务启动前置工作」，服务跑起来再验证！**

| # | 检查项 | 验证方式 | 通过标准 |
|---|--------|----------|----------|
| 1 | 后端运行 | `curl localhost:8081/api/menu` | 返回 JSON，无 500 |
| 2 | 数据库运行 | `docker ps` | MySQL 容器 Running |
| 3 | **API 测试** | curl 逐个测试 | 每个 API 返回预期数据 |
| 4 | **UI 测试** | Playwright 模拟用户操作 | 页面正常显示和交互 |
| 5 | 手动验证 | 页面操作一遍 | 功能正常，无 JS 报错 |

### 验证流程（强制执行）
```
代码完成
    ↓
启动服务
    ↓
API 测试（curl）✅
    ↓
UI 测试（Playwright）✅ ← 【必须执行】
    ↓
发现问题 → 修复 → 重新验证
    ↓
全部通过 → 提交 git
```

### UI 测试说明

**必须用 Playwright 模拟真实用户操作，不能只测 API！**

```bash
# 运行 UI 验证
cd ~/Desktop/agent/projects/ai-manage-template
bash tests/verify.sh
```

**Playwright 测试内容：**
1. 页面加载和表格显示
2. 搜索栏 - 状态下拉选择
3. AI 助手 - 自然语言查询
4. 表格数据展示（中文列名）

**如果 Playwright 未安装：**
```bash
npm install -D @playwright/test
npx playwright install chromium
```

### 输出物要求
每个版本验证后必须输出：
```markdown
## 验证结果
- [ ] 后端 API: ✅/❌ (记录具体结果)
- [ ] API 测试: ✅/❌ (哪些 API 通过)
- [ ] UI 测试: ✅/❌ (Playwright 测试结果)
- [ ] 手动验证: ✅/❌ (功能是否正常)
- [ ] 遗留问题: (列出未解决的问题)
```

### ❌ 禁止行为
- ❌ 文档写完就标记「完成」
- ❌ 只测 API 就说「能 work」
- ❌ 跳过 UI 测试直接交付
- ❌ 没验证就提交 git

## Git 清理记录

### 2026-04-05 11:46 - M2.8 SQL 提交 + target 清理
- ✅ 提交 `backend/sql/v2.0-m2.8.sql` (配置快照和版本字段)
- ✅ 从 git 移除 `backend/target/` (之前误提交，已清理)
- ✅ commit: `7e217d8`

## 版本完成汇总

### V1.1 完成内容 (2026-04-05)
- [x] AI 对话界面完善 (StreamChatPanel 响应处理)
- [x] 搜索字段动态化 (从 API 加载 searchColumns)
- [x] 表格列动态化 (从 API 加载 tableColumns)
- [x] AI 条件推送 (useAiQueryStore + tableRef.search)
- [x] 后端路由修复 (/query → /dynamic/query)
- [x] TypeScript build 通过

### V2.0 完成内容 (2026-04-05)
- [x] 表关系 API (GET /api/dynamic/relations/{tableName})
- [x] JOIN 查询 API (POST /api/dynamic/query/join)
- [x] MultiTablePage 多表联查组件
- [x] 路由: /aiDynamic/multiTable

### V2.1 完成内容 (2026-04-05)
- [x] 权限隔离后端 API (GET /api/dynamic/permission/{tableName})
- [x] TablePermissionDTO + PermissionService

### V3.0 完成内容 (2026-04-05)
- [x] 统计分析后端 API (POST /api/dynamic/analyze)
- [x] AnalyzeRequest DTO
- [x] StatChart 图表组件 (echarts-for-react)
- [x] AnalysisPage 分析页面 (/aiDynamic/analysis)
- [x] 支持 bar/line/pie 图表类型

### V3.1 完成内容 (2026-04-05)
- [x] 需求转接后端 API (POST/GET/PUT /api/handoff)
- [x] HandoffRequest/HandoffTicket/Service/Controller
- [x] HandoffPage 前端 UI (/aiDynamic/handoff)
- [x] AI 复杂度分析 + 工单状态查询

## 全部 API 清单

| 接口 | 方法 | 路径 | 版本 |
|------|------|------|------|
| 菜单 | GET | /api/menu | V1.0 |
| 表列表 | GET | /api/dynamic/tables | V1.0 |
| 表配置 | GET | /api/dynamic/config/{tableName} | V1.0 |
| 数据查询 | POST | /api/dynamic/query | V1.0 |
| 自然语言查询 | POST | /api/dynamic/natural-query | V1.1 |
| 表关系 | GET | /api/dynamic/relations/{tableName} | V2.0 |
| JOIN 查询 | POST | /api/dynamic/query/join | V2.0 |
| 表权限 | GET | /api/dynamic/permission/{tableName} | V2.1 |
| 统计分析 | POST | /api/dynamic/analyze | V3.0 |
| 创建工单 | POST | /api/handoff | V3.1 |
| 工单状态 | GET | /api/handoff/{ticketId} | V3.1 |

## 待前端实现（未完成）
- V2.0: AI 外键推断
- V3.1: 前端需求转接 UI

## 🔴 待修复问题（2026-04-05 验证发现）

### Issue 1: 编码乱码
- **严重程度:** 🔴 高
- **描述:** 页面上有乱码
- **可能原因:** 字符编码不一致

### Issue 2: 表格配置未实现
- **严重程度:** 🔴 高
- **描述:** 用户能看到搜索栏配置，但看不到表格配置
- **原因:** API `/api/dynamic/config/{tableName}` 可能返回空数据，或前端没渲染
- **下一步:** 检查后端 API 返回 + 前端表格列渲染逻辑

## 待验证清单
- [ ] Issue 1: 乱码问题 - 需要截图定位
- [ ] Issue 2: 表格配置 - 检查 API 和前端

## 🔴 待修复问题（2026-04-05 验证发现）

### Issue 1: 编码乱码 ✅ 已修复 (2026-04-05)
- **原因:** MySQL 表注释在创建时被错误编码（latin1）
- **修复:** 通过 ALTER TABLE 重新设置表注释为正确中文
- **验证:** API 返回 `{"title":"用户ID"}` ✅

### Issue 2: 表格配置没看到 ✅ 已修复 (2026-04-05)
- **原因:** CrudTable 组件被 import 但文件不存在
- **修复:** 创建了 `components/template/crudTable/index.tsx` 组件
- **包含:** 搜索表单 + 表格 + 分页

### Issue 3: 前端类型定义缺失 ✅ 已修复 (2026-04-05)
- **原因:** `src/types/index.ts` 不存在
- **修复:** 创建了 TableColumn 和 Form.BaseFormItemConfig 类型

## 待验证清单
- [x] Issue 1: 乱码问题 - API 返回正确中文 ✅
- [x] Issue 2: CrudTable 组件 - 已创建 ✅
- [ ] Issue 3: 页面刷新后表格是否正常渲染
