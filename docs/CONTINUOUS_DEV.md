# 持续开发任务

## 状态
- 当前版本: V3.1 ✅ 完成 (2026-04-05)
- 下个版本: 已完成全部计划版本
- 运行时间: 5 小时 (00:00 - 05:00)
- 每次执行间隔: 30 分钟

## 版本计划
```
V1.0 ✅ → V1.1 ✅ → V2.0 ✅ → V2.1 ✅ → V3.0 ✅ → V3.1 ✅
```

## 执行策略
1. 每个版本完整执行: brainstorming → writing-plans → subagent → **QA验证** → verification
2. 版本结束后自动进入下一个版本
3. 每个版本创建 MD 文档记录变更

## QA 要求
**每个版本必须通过 QA 才能结束！**
- 前端: 浏览器测试 (http://localhost:5173)
- 后端: curl 接口测试
- 报错必须修复后才能继续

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
