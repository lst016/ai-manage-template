# AI Manage Template - 版本规划

## 项目概述

**目标用户：** 业务人员（不需要懂 SQL）  
**核心能力：** AI 驱动的动态表格 + 自然语言查询  
**复杂度分级：** 简单配置预制组件，复杂走本地开发

---

## 版本规划

### V1.0 - MVP（基础动态表格）

**目标：** 能跑起来的最小可用版本

**功能清单：**
1. [x] DDL 拉取 - 从数据库读取表结构
2. [x] 动态表格渲染 - 根据 DDL 自动生成 CRUD 表格
3. [x] 基础搜索 - 姓名、邮箱、手机号筛选
4. [x] 分页显示 - 25条/页
5. [x] Menu 接口 - 返回权限路径
6. [x] AI 聊天入口 - 抽屉式 AI 助手按钮
7. [ ] 自然语言解析 - AI 将用户问题转为查询条件
8. [ ] AI 条件合并 - AI 条件 + 手动条件合并

**前端组件：**
- [x] /api/menu 接口
- [x] /api/dynamic/tables 接口
- [x] /api/dynamic/query/list 接口
- [x] CrudTable 集成
- [ ] StreamChatPanel 抽屉集成
- [ ] AI 条件状态管理

**后端接口：**
- [x] GET /api/menu
- [x] GET /api/dynamic/tables
- [x] GET /api/dynamic/config/{tableName}
- [x] POST /api/dynamic/query/list
- [ ] POST /api/natural-query

**交付标准：** 业务人员打开页面 → 看到数据表格 → 能搜索筛选

---

### V1.1 - 增强搜索 + AI 对话

**目标：** 搜索体验优化 + AI 对话可用

**功能清单：**
1. [ ] AI 对话界面 - 流式输出，显示思考过程
2. [ ] AI 条件推送 - AI 生成的查询条件自动应用到表格
3. [ ] 搜索字段动态化 - 根据 DDL 自动生成搜索表单
4. [ ] 表格列动态化 - 根据 DDL 自动生成列配置
5. [ ] 中文列名支持 - 用 column comment 而非字段名

**前端组件：**
- [ ] StreamChatPanel 完善
- [ ] AI 条件 store (zustand)
- [ ] 动态 searchColumns 生成
- [ ] 动态 tableColumns 生成

**交付标准：** 业务人员输入"查看 id<10 的用户" → AI 生成条件 → 表格自动刷新

---

### V2.0 - 多表联查

**目标：** 支持跨表数据分析

**功能清单：**
1. [ ] 表关系管理 - 读取外键关系
2. [ ] 多表选择器 - AI 或手动选择关联表
3. [ ] JOIN 配置 - 自动/手动指定关联条件
4. [ ] 跨表字段展示 - 关联表的字段显示
5. [ ] AI 外键推断 - AI 自动识别表关系

**前端组件：**
- [ ] 表关系图/选择器
- [ ] 多表 JOIN 配置面板
- [ ] 跨表字段映射

**后端接口：**
- [ ] GET /api/dynamic/relations/{tableName}
- [ ] POST /api/dynamic/query/join

**交付标准：** 业务人员说"查看用户的订单" → 自动 JOIN → 看到用户+订单数据

---

### V2.1 - 权限隔离（可选）

**目标：** 数据安全基础保障

**功能清单：**
1. [ ] 用户权限表设计
2. [ ] 表/字段级权限配置
3. [ ] 权限透传到前端
4. [ ] 无权限时的降级处理

**交付标准：** 业务人员只能看到自己有权限的表和数据

---

### V3.0 - 高级分析

**目标：** 简单统计分析

**功能清单：**
1. [ ] 简单统计 - COUNT, SUM, AVG, MAX, MIN
2. [ ] 分组统计 - GROUP BY
3. [ ] AI 数据解读 - "为什么这个月业绩下降了"
4. [ ] 图表展示 - 简单的柱状图/折线图

**交付标准：** 业务人员问"本月销售额" → 返回统计结果 → 可视化展示

---

### V3.1 - 复杂需求转接

**目标：** 复杂需求无缝转人工

**功能清单：**
1. [ ] 复杂度检测 - AI 判断是否需要人工介入
2. [ ] 需求转接 - 生成工单/通知
3. [ ] 进度追踪 - 查看处理状态

**交付标准：** AI 说"这个需求比较复杂，已转给开发人员处理"

---

## 开发优先级

```
V1.0 → V1.1 → V2.0 → V2.1 → V3.0 → V3.1
 |      |      |      |      |      |
 MVP   AI+搜索  多表   权限   分析   转接
```

---

## 技术债务 & 已知问题

| 问题 | 状态 | 说明 |
|------|------|------|
| 中文乱码 | 待修复 | MySQL UTF8MB4 编码问题 |
| Vite HMR 不稳定 | 待优化 | 开发体验问题 |
| Drawer 未渲染 | 待修复 | StreamChatPanel 集成问题 |
| `returnFullResponse` undefined | 已修复 | request/index.ts |

---

## MD 文件清单

每个版本对应一个 MD：
- `docs/VERSION/v1.0-mvp.md`
- `docs/VERSION/v1.1-ai-search.md`
- `docs/VERSION/v2.0-multi-table.md`
- `docs/VERSION/v2.1-permission.md`
- `docs/VERSION/v3.0-analysis.md`
- `docs/VERSION/v3.1-handoff.md`
