# 持续开发任务

## 状态
- 当前版本: V2.0 ✅ 完成 (2026-04-05)
- 下个版本: V2.1
- 运行时间: 5 小时 (00:00 - 05:00)
- 每次执行间隔: 30 分钟

## 版本计划
```
V1.0 ✅ → V1.1 ✅ → V2.0 ✅ → V2.1 → V3.0 → V3.1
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

## V2.0 完成内容 (2026-04-05)
- [x] 表关系 API (GET /api/dynamic/relations/{tableName})
- [x] JOIN 查询 API (POST /api/dynamic/query/join)
- [x] MultiTablePage 多表联查组件
- [x] 路由: /aiDynamic/multiTable

## V1.1 完成内容 (2026-04-05)
- [x] AI 对话界面完善 (StreamChatPanel 响应处理)
- [x] 搜索字段动态化 (从 API 加载 searchColumns)
- [x] 表格列动态化 (从 API 加载 tableColumns)
- [x] AI 条件推送 (useAiQueryStore + tableRef.search)
- [x] 后端路由修复 (/query → /dynamic/query)
- [x] TypeScript build 通过

## 待执行
- V2.1: 权限隔离
- V3.0: 高级分析
- V3.1: 复杂需求转接
