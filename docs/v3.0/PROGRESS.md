# V3.0 XChat 全局组件集成 - 项目进度

**更新时间：** 2026-04-05 14:30
**状态:** 🚧 进行中

---

## 📋 当前任务

**任务编号：** M3.7
**任务名称：** AI 配置质量评估 + 用户反馈优化流程

### 背景
收集用户对 AI 生成配置的反馈，用于优化提示词质量和模型效果。

### 核心功能
1. **反馈提交** - 用户对 AI 生成配置的评价（接受/修改/拒绝）
2. **评分系统** - 1-5 星评分
3. **变更追踪** - 记录 AI 配置与用户最终配置的差异
4. **统计分析** - 模板维度的接受率、平均评分统计

### 触发时机
- AI 生成配置并用户确认应用后
- AI 修改配置并用户确认后

**项目路径：** `~/Desktop/agent/projects/ai-manage-template/`

### 背景
M3.1 已完成 XChat 基础组件。M3.2 需要实现：用户用自然语言描述需求，AI 生成完整的页面配置。

### 核心逻辑
用户说：「创建一个订单管理页面，包含订单号、客户名称、订单金额、订单状态、下单时间」

AI 解析字段 → 自动推断类型/校验规则 → 生成完整 PageConfig

---

## ✅ M3.5 完成内容

### 1. EnhancedConfigPanel 增强配置面板

**新增文件：**
- `frontend/src/components/xchat/EnhancedConfigPanel.tsx` - 增强配置面板组件

**特性：**
- **Tab 切换** - 表格列 / 搜索栏 / 功能 / 预览 四个 Tab
- **列管理** - 添加/删除/编辑列配置（标题、类型、宽度、排序、调整）
- **搜索栏配置** - 多选搜索字段
- **功能开关** - 新增/编辑/删除功能开关
- **配置预览** - JSON 格式预览
- **AI 建议按钮** - 触发 AI 配置建议
- **保存功能** - 调用 onSave 保存配置

**组件 Props：**
```typescript
interface EnhancedConfigPanelProps {
  pageConfig: PageConfig
  onChange?: (config: Partial<PageConfig>) => void
  onSave?: (config: PageConfig) => void
  onAiSuggest?: () => void
}
```

### 2. XChatContainer 双模式切换

**修改文件：** `frontend/src/components/xchat/XChatContainer.tsx`

**新增功能：**
- **简单模式** - 原有 ConfigPanel
- **增强模式** - 新的 EnhancedConfigPanel
- **模式切换按钮** - 「简单配置」/「高级配置」切换

**布局：**
```
┌─────────────────────────────┐
│ [简单配置] [高级配置]        │  ← 模式切换
├─────────────────────────────┤
│                             │
│   ConfigPanel /             │
│   EnhancedConfigPanel       │  ← 动态切换
│                             │
└─────────────────────────────┘
```

### 3. 新增类型定义

**文件：** `frontend/src/types/index.ts`

**新增类型：**
```typescript
// 增强列配置
export interface ColumnConfig {
  field: string
  title: string
  type: 'text' | 'number' | 'date' | 'enum'
  width?: number
  sortable?: boolean
  resizable?: boolean
}

// 搜索栏列配置
export interface SearchColumn {
  field: string
  title: string
  type: 'text' | 'number' | 'date' | 'enum'
  operator?: 'LIKE' | '=' | '>' | '<' | '>=' | '<='
}

// 功能配置
export interface FeatureConfig {
  create?: boolean
  update?: boolean
  delete?: boolean
  export?: boolean
}

// 页面配置（新增字段）
export interface PageConfig {
  pageKey?: string
  tableName?: string
  pageName?: string
  tableColumns?: Array<{ field: string; title: string; dataType: string }>
  searchColumns?: string[]
  searchLayout?: 'inline' | 'horizontal' | 'grid'
  features?: {
    create?: boolean
    update?: boolean
    delete?: boolean
  }
}
```

### 4. 组件导出更新

**文件：** `frontend/src/components/xchat/index.tsx`

**新增导出：**
```typescript
export { default as EnhancedConfigPanel } from './EnhancedConfigPanel'
export type { ColumnConfig, SearchColumn, FeatureConfig } from '../../types'
```

---

## ✅ 完成内容

### 1. 前端 XChat 组件结构

```
components/xchat/
├── index.tsx              # 导出入口
├── XChatContainer.tsx      # 容器组件（浮窗控制）
├── XChatPanel.tsx         # 对话面板
├── ConfigPanel.tsx        # 配置面板
├── ModeSwitch.tsx         # 模式切换
└── hooks/
    └── useXChat.ts        # XChat 状态管理
```

**组件说明：**

| 组件 | 功能 |
|------|------|
| `XChatContainer` | 全局浮窗按钮 + Drawer 容器 |
| `XChatPanel` | AI 对话面板（消息列表 + 输入框） |
| `ConfigPanel` | 页面配置面板（搜索栏/表格/功能开关） |
| `ModeSwitch` | 模式切换按钮（对话/配置） |
| `useXChat` | 状态管理 Hook（mode, drawerVisible, messages） |

### 2. XChatContainer 特性

- **FloatButton** 浮动按钮（右下角）
  - 对话模式：默认样式 + 🤖 图标
  - 配置模式：Primary 样式 + ⚙️ 图标
- **Drawer** 右侧抽屉（420px）
  - 支持模式切换
  - 自定义标题（💬 AI 助手 / ⚙️ 页面配置）

### 3. XChatPanel 特性

- **消息气泡 UI**（类似 ChatGPT）
  - 用户消息：蓝色背景 + 右对齐
  - AI 消息：灰色背景 + 左对齐
  - 头像图标区分角色
- **自动滚动**到底部
- **流式响应**支持（扩展点）
- **错误处理** + 友好提示
- **空状态引导**（示例问题）

### 4. ConfigPanel 特性

- **搜索栏配置**
  - searchColumns 多选
  - searchLayout 单选（inline/horizontal/grid）
- **表格配置**
  - tableColumns 多选
- **功能开关**
  - 新增/编辑/删除 Switch

### 5. 集成到 AppLayout

- 全局 `currentPageConfig` 状态
- `handleConfigChange` 配置变更回调
- XChatContainer 作为全局组件挂载

### 6. 后端 AI 对话 API

**新增文件：**
- `dto/AiChatRequest.java` - 请求 DTO
- `dto/AiChatResponse.java` - 响应 DTO
- `controller/AiChatController.java` - 控制器

**API 接口：**
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/ai/chat` | 通用 AI 对话 |

**新增 Service 方法：**
- `parseIntent()` - 意图识别（config_modify / chat）
- `chat()` - 普通对话
- `generateConfigChange()` - 配置修改

---

## ✅ M3.2 完成内容

### 1. AI 自然语言生成页面配置

**后端新增文件：**
- `dto/GenerateConfigRequest.java` - 生成配置请求 DTO
- `dto/GeneratedConfigDTO.java` - 生成配置响应 DTO（含嵌套类 ColumnConfigDTO, SearchColumnConfig, FeatureConfig, EnumOption）

**后端修改文件：**
- `service/AiChatService.java` - 新增方法：
  - `generateConfigFromNaturalLanguage()` - 主方法
  - `parseFieldList()` - 解析字段列表（关键词匹配 + AI 备用）
  - `parseFieldsWithAI()` - AI 解析字段
  - `inferColumnConfig()` - 推断列配置
  - `generatePageKey()` - 生成页面 Key
  - `extractPageName()` - 提取页面名称
  - `inferTableName()` - 推断表名
  - `isSearchableType()` - 判断是否可搜索
  - `containsAny()` - 字符串包含判断
- `controller/AiChatController.java` - 新增 `/api/ai/generate` 接口

**前端修改文件：**
- `api/aiChat.ts` - 新增 `generateConfig()` API 方法
- `components/xchat/XChatPanel.tsx` - 新增：
  - `detectPageCreation()` - 检测页面创建意图
  - `handleGenerateConfig()` - 配置生成处理（含预览 Modal）
  - 集成到 `handleSend()` 自动触发

### 2. API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/ai/generate` | 自然语言生成页面配置 |

**请求示例：**
```json
{
  "description": "创建一个订单管理页面，包含订单号、客户名称、订单金额、订单状态、下单时间",
  "datasourceKey": "mysql_default"
}
```

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageKey": "创建一个订单",
    "pageName": "创建一个订单管理页面",
    "datasourceKey": "mysql_default",
    "tableName": "order",
    "tableColumns": [
      {"field": "order_no", "title": "订单号", "type": "text", "width": 120, "sortable": true},
      {"field": "customer_name", "title": "客户名称", "type": "text", "width": 150, "sortable": true},
      {"field": "order_amount", "title": "订单金额", "type": "number", "width": 120, "align": "right"},
      {"field": "order_status", "title": "订单状态", "type": "enum", "enums": [...], "width": 100},
      {"field": "order_time", "title": "下单时间", "type": "date", "width": 160}
    ],
    "searchColumns": [...],
    "features": {"create": true, "update": true, "delete": true, "export": true}
  }
}
```

### 3. 字段类型推断规则

| 关键词 | 类型 | 宽度 | 其他 |
|--------|------|------|------|
| amount, price, money, 金额, 价格 | number | 120 | right 对齐 |
| status, 状态 | enum | 100 | 待支付/已支付/已取消/已完成 |
| time, date, 时间, 日期 | date | 160 | - |
| name, 名称, 姓名 | text | 150 | maxLength: 100 |
| id, no, 编号, code | text | 120 | maxLength: 50 |
| phone, 手机 | text | 130 | maxLength: 20 |
| email | text | 180 | maxLength: 100 |
| address, 地址 | text | 200 | - |
| remark, 备注, description | text | 200 | - |

---

## 📁 文件变更清单 (M3.2)

### 新增文件

**前端 (M3.1 + M3.2)：**
- `frontend/src/components/xchat/index.tsx`
- `frontend/src/components/xchat/XChatContainer.tsx`
- `frontend/src/components/xchat/XChatPanel.tsx`
- `frontend/src/components/xchat/ConfigPanel.tsx`
- `frontend/src/components/xchat/ModeSwitch.tsx`
- `frontend/src/components/xchat/hooks/useXChat.ts`
- `frontend/src/api/aiChat.ts` - 新增 generateConfig API

**后端 (M3.1 + M3.2)：**
- `backend/src/main/java/com/aimanage/dto/AiChatRequest.java`
- `backend/src/main/java/com/aimanage/dto/AiChatResponse.java`
- `backend/src/main/java/com/aimanage/dto/GenerateConfigRequest.java` - M3.2 新增
- `backend/src/main/java/com/aimanage/dto/GeneratedConfigDTO.java` - M3.2 新增
- `backend/src/main/java/com/aimanage/controller/AiChatController.java`

### 修改文件

- `frontend/src/layouts/AppLayout.tsx` - 集成 XChatContainer
- `frontend/src/api/aiChat.ts` - 新增 generateConfig 方法
- `frontend/src/components/xchat/XChatPanel.tsx` - 新增配置生成处理
- `backend/src/main/java/com/aimanage/service/AiChatService.java` - 新增自然语言生成配置方法

### 文档：

- `docs/v3.0/PROGRESS.md` - 本文档

---

## ✅ M3.3 完成内容

### 1. AI 配置修改 + 热更新

**后端新增文件：**
- `dto/ConfigModification.java` - 配置修改指令（type/field/title/newValue/width/feature/enabled）
- `dto/ModifyConfigRequest.java` - 配置修改请求（pageKey/message）
- `dto/ConfigModifyResponse.java` - 配置修改响应（message/modifications/newConfig）

**后端新增 Service 方法（AiChatService）：**
- `parseModifications()` - 解析自然语言修改意图，返回修改指令列表
- `applyModifications()` - 应用修改到配置（深拷贝后修改）
- `updateColumnType()` - 修改列类型（如 status → enum 下拉选择）
- `addColumn()` - 添加新列
- `removeColumn()` - 删除列
- `updateColumnWidth()` - 修改列宽
- `updateFeature()` - 修改功能开关
- `deepClone()` / `deepCloneList()` - 深拷贝工具
- `extractFieldName()` / `extractFieldTitle()` / `extractWidth()` - 字段信息提取
- `toFieldName()` - 中文转英文字段名

**后端修改：**
- `AiChatController` - 新增 `POST /api/ai/modify` 接口
  - 依赖注入 `ConfigService`
  - 获取当前配置 → 解析意图 → 应用修改 → 保存 → 返回新配置

**前端修改：**
- `api/aiChat.ts` - 新增 `modifyConfig()` API
- `components/xchat/XChatPanel.tsx`:
  - `pageConfig.pageKey` 新增字段
  - `detectConfigModification()` - 检测配置修改意图
  - `handleModifyConfig()` - 调用 `/api/ai/modify` 并触发热更新 `onConfigChange`

### 2. API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/ai/modify` | 配置热修改 |

**请求示例：**
```json
{
  "pageKey": "order_management",
  "message": "把状态字段改成下拉选择"
}
```

**响应示例：**
```json
{
  "code": 0,
  "message": "已修改配置",
  "data": {
    "message": "已修改配置",
    "modifications": [
      {"type": "column_type", "field": "status", "newValue": "enum"}
    ],
    "newConfig": {
      "tableColumns": [...],
      "features": {...}
    }
  }
}
```

### 3. 支持的修改类型

| 关键词 | 修改类型 | 说明 |
|--------|----------|------|
| 改成下拉/改成enum | column_type | 状态字段改为下拉选择 |
| 添加/新增/加一个 | add_column | 添加新列 |
| 删除/移除/去掉 | remove_column | 删除列 |
| 禁用/关闭 | feature | 禁用功能（create/update/delete/export） |
| 启用/开启/打开 | feature | 启用功能 |
| 列宽/宽度 | column_width | 修改列宽 |

### 4. 深拷贝机制

`applyModifications` 使用深拷贝生成新配置，不修改原对象，确保回滚能力。

---

## ✅ M3.4 完成内容

### 1. AI 数据解读后端实现

**新增 DTO 文件：**
- `dto/ColumnConfig.java` - 列配置（field, title, type, important, keyField, enums）
- `dto/EnumConfig.java` - 枚举配置
- `dto/RowInsightRequest.java` - 行摘要请求
- `dto/RowInsight.java` - 行摘要响应（含 HighlightItem, AlertItem 内部类）
- `dto/BatchInsightRequest.java` - 批量对比请求
- `dto/BatchInsight.java` - 批量对比响应（含 StatResult 内部类）

**新增 Controller：**
- `controller/DataInsightController.java`
  - POST `/api/ai/insight/row` - 选中行数据摘要
  - POST `/api/ai/insight/batch` - 批量行对比分析

**新增 Service 方法（AiChatService）：**
- `generateRowInsight()` - 生成选中行数据摘要
- `generateBatchInsight()` - 生成批量行对比分析
- `inferTableContext()` - 推断表上下文
- `findKeyFields()` - 查找关键字段
- `detectAnomalies()` - 检测数据异常（状态异常、金额负数、空值）
- `generateExplanations()` - 生成字段解释（枚举标签、状态翻译）
- `translateStatus()` - 状态值翻译

### 2. AI 数据解读前端实现

**新增组件：**
- `components/template/dataInsight/RowInsightTooltip.tsx` - 悬停显示 AI 解读 Tooltip
- `components/template/dataInsight/BatchInsightModal.tsx` - 批量对比 Modal
- `components/template/dataInsight/index.ts` - 导出入口

**更新组件：**
- `components/crud/CrudTable.tsx`
  - 新增 `enableInsight` prop 启用 AI 解读
  - 新增 `onSelectionChange` prop 行选中回调
  - 选中行时显示「AI 解读」按钮
  - 选中多行时显示「对比 N 条记录」按钮
  - 集成 RowInsightTooltip 和 BatchInsightModal

### 3. API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/ai/insight/row` | 选中行数据摘要 |
| POST | `/api/ai/insight/batch` | 批量行对比分析 |

**Row Insight 响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "summary": "这是一条订单管理记录。关键信息：订单号:ORD20240101；客户名称:张三；",
    "highlights": [
      {"field": "order_amount", "value": "15000.00", "importance": "high"}
    ],
    "alerts": [
      {"field": "status", "value": "-1", "alertType": "warning", "message": "该记录已标记为删除"}
    ],
    "explanations": {
      "order_status": "已取消",
      "pay_status": "待支付"
    }
  }
}
```

**Batch Insight 响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "count": 5,
    "stats": {
      "order_amount": {
        "sum": 75000.00,
        "avg": 15000.00,
        "max": 25000.00,
        "min": 8000.00,
        "count": 5
      }
    },
    "comparison": "共 5 条记录。数值字段统计：order_amount-总和=75000.00,均值=15000.00;"
  }
}
```

### 4. 异常检测规则

| 字段 | 条件 | 告警类型 | 消息 |
|------|------|----------|------|
| status | deleted 或 -1 | warning | 该记录已标记为删除 |
| amount | < 0 | anomaly | 金额为负数，存在数据异常 |
| * | null 或空字符串 | info | XX 字段为空 |

### 5. 状态翻译规则

| 原始值 | 翻译结果 |
|--------|----------|
| 0 | 待处理 |
| 1 | 处理中 |
| 2 | 已完成 |
| -1 | 已取消 |

---

## 📁 文件变更清单 (M3.4)

### 新增文件

**后端 DTO：**
- `backend/src/main/java/com/aimanage/dto/ColumnConfig.java`
- `backend/src/main/java/com/aimanage/dto/EnumConfig.java`
- `backend/src/main/java/com/aimanage/dto/RowInsightRequest.java`
- `backend/src/main/java/com/aimanage/dto/RowInsight.java`
- `backend/src/main/java/com/aimanage/dto/BatchInsightRequest.java`
- `backend/src/main/java/com/aimanage/dto/BatchInsight.java`

**后端 Controller：**
- `backend/src/main/java/com/aimanage/controller/DataInsightController.java`

**前端组件：**
- `frontend/src/components/template/dataInsight/RowInsightTooltip.tsx`
- `frontend/src/components/template/dataInsight/BatchInsightModal.tsx`
- `frontend/src/components/template/dataInsight/index.ts`

### 修改文件

- `backend/src/main/java/com/aimanage/service/AiChatService.java` - 新增数据解读方法
- `backend/src/main/java/com/aimanage/controller/AiChatController.java` - 添加 Map import
- `frontend/src/components/crud/CrudTable.tsx` - 集成 AI 数据解读

---

## ✅ M3.6 完成内容

### 1. AI 提示词模板库

**新增后端文件：**
- `config/AiPromptTemplate.java` - 模板配置类（含 Example 内部类）
- `repository/AiPromptTemplateRepository.java` - 模板仓库（内存实现）

**5 个内置模板：**
| ID | 名称 | 分类 | 描述 |
|----|------|------|------|
| general | 通用 CRUD | 通用 | 适用于一般的数据管理页面 |
| ecommerce | 电商管理 | 电商 | 适用于商品、订单、库存等电商场景 |
| crm | 客户管理 | CRM | 适用于客户、线索、商机等 CRM 场景 |
| user_management | 用户管理 | 用户管理 | 适用于用户账号、会员管理等场景 |
| order_management | 订单管理 | 订单管理 | 适用于订单处理、售后等场景 |

**模板结构：**
- `systemPrompt` - 系统提示词（领域知识、字段映射、枚举推荐）
- `userTemplates` - 用户提示词模板（generate/modify/explain）
- `examples` - 示例（input/expectedOutput）

**后端修改：**
- `AiChatController.java` - 新增模板 API
  - `GET /api/ai/templates` - 获取所有模板
  - `GET /api/ai/templates/{id}` - 获取单个模板

**前端新增：**
- `components/xchat/TemplateSelector.tsx` - 模板选择组件
  - 基于 Ant Design Select
  - 分类标签彩色显示（通用=default, 电商=blue, CRM=purple, 用户管理=green, 订单管理=orange）
  - 自动调用 `/api/ai/templates` 获取模板列表

**前端修改：**
- `types/index.ts` - 新增 `AiPromptTemplate` 类型
- `components/xchat/XChatPanel.tsx`
  - 集成 TemplateSelector
  - 新增 `currentTemplate` state
  - 模板选择器显示在输入框上方

### 2. API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/ai/templates` | 获取所有提示词模板 |
| GET | `/api/ai/templates/{id}` | 获取指定模板 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "general",
      "name": "通用 CRUD",
      "category": "通用",
      "description": "适用于一般的数据管理页面",
      "systemPrompt": "你是一个智能数据管理助手...",
      "userTemplates": {
        "generate": "创建一个{pageName}页面，包含：{fields}",
        "modify": "把{what}改成{how}",
        "explain": "解释这行数据的含义"
      }
    }
  ]
}
```

### 3. 行业模板特性

**电商模板：**
- 字段映射：name→商品名称, price→价格, stock→库存, order_amount→订单金额
- 枚举推荐：订单状态(待支付/已支付/已发货/已完成/已取消), 商品状态(上架/下架)
- 状态值：0=待支付, 1=已支付, 2=已发货, 3=已完成, -1=已取消

**用户管理模板：**
- 字段映射：username→用户名, phone→手机号, email→邮箱, status→用户状态
- 会员等级：1=普通, 2=铜牌, 3=银牌, 4=金牌, 5=钻石
- 安全建议：手机号脱敏显示, 敏感操作记录日志

**订单管理模板：**
- 状态流转图：待支付→已支付→已发货→已完成 / 已取消 / 已退款
- 推荐字段配置：订单号(180px), 下单用户(120px), 订单金额(右对齐), 状态(enum)
- 异常检测：订单金额<0, 状态=已取消但支付时间不为空

**CRM 模板：**
- 客户类型：1=潜在, 2=意向, 3=成交, 4=失效
- 商机阶段：初步接触→需求确认→方案报价→合同签订→已成交
- 推荐配置：客户状态彩色 tag, 商机金额右对齐+货币格式

---

## 📁 文件变更清单 (M3.6)

### 新增文件

**后端：**
- `backend/src/main/java/com/aimanage/config/AiPromptTemplate.java`
- `backend/src/main/java/com/aimanage/repository/AiPromptTemplateRepository.java`

**前端：**
- `frontend/src/components/xchat/TemplateSelector.tsx`

### 修改文件

**后端：**
- `backend/src/main/java/com/aimanage/controller/AiChatController.java` - 新增模板 API

**前端：**
- `frontend/src/components/xchat/XChatPanel.tsx` - 集成模板选择器
- `frontend/src/types/index.ts` - 新增 AiPromptTemplate 类型

---

## 🔜 后续任务

- [ ] 测试模板列表 API
- [ ] 测试模板切换
- [ ] 测试不同模板下的 AI 生成质量
- [ ] Git commit

---

---

## ✅ M3.7 完成内容

### 1. 后端反馈数据模型

**新增实体：**
- `entity/ConfigFeedback.java` - 反馈实体
  - id, pageKey, userId, feedbackType, rating
  - aiConfigSnapshot, finalConfigSnapshot, modifications
  - feedbackTime, templateId, comment

**新增 Repository：**
- `repository/ConfigFeedbackRepository.java`
  - findByTemplateId(), findByPageKey(), findByUserId()
  - statsByTemplate() - 统计模板接受率、平均评分
  - countByPageKeyGroupByFeedbackType() - 按类型统计

**新增 Controller：**
- `controller/ConfigFeedbackController.java`
  - POST `/api/ai/feedback` - 提交反馈
  - GET `/api/ai/feedback/page/{pageKey}` - 获取页面反馈历史
  - GET `/api/ai/feedback/stats/templates` - 获取模板统计
  - GET `/api/ai/feedback/list` - 获取所有反馈（分页）
  - GET `/api/ai/feedback/{id}` - 获取单个反馈详情

### 2. 前端反馈组件

**新增组件：**
- `components/xchat/ConfigFeedback.tsx`
  - 三按钮选择（直接使用/修改后使用/不满意）
  - 星级评分（1-5 星）
  - 备注输入框
  - 自动计算配置差异（新增/删除/修改的列）
  - 提交到 `/api/ai/feedback`

### 3. XChatPanel 集成

**修改文件：** `frontend/src/components/xchat/XChatPanel.tsx`

**新增功能：**
- 反馈相关状态（feedbackVisible, aiGeneratedConfig, userFinalConfig）
- `handleGenerateConfig` 中应用配置后弹出反馈
- `handleModifyConfig` 中修改配置后弹出反馈
- `handleFeedbackSubmit` / `handleFeedbackClose` 处理回调
- ConfigFeedback 组件渲染

### 4. SQL Schema

**新增文件：** `backend/sql/v3.0-m3.7-feedback.sql`

```sql
CREATE TABLE config_feedback (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    page_key VARCHAR(100),
    user_id VARCHAR(100),
    feedback_type VARCHAR(20),  -- accept/modify/reject
    rating INT,                  -- 1-5
    ai_config_snapshot TEXT,
    final_config_snapshot TEXT,
    modifications TEXT,
    feedback_time DATETIME,
    template_id VARCHAR(50),
    comment TEXT
);
```

### 5. 反馈触发流程

```
用户输入 → AI 生成配置 → 预览 Modal → 用户确认 → 配置应用 → 反馈弹窗
                                      ↓
                               用户选择：直接使用 / 修改后使用 / 不满意
                                      ↓
                               提交反馈 → 存储到数据库
```

### 6. API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/ai/feedback` | 提交反馈 |
| GET | `/api/ai/feedback/page/{pageKey}` | 获取页面反馈历史 |
| GET | `/api/ai/feedback/stats/templates` | 获取模板统计 |
| GET | `/api/ai/feedback/list` | 获取反馈列表 |
| GET | `/api/ai/feedback/{id}` | 获取单个反馈 |

**提交请求示例：**
```json
{
  "pageKey": "order_management",
  "feedbackType": "modify",
  "rating": 4,
  "aiConfigSnapshot": "{...}",
  "finalConfigSnapshot": "{...}",
  "modifications": "{\"added\":[\"remark\"],\"removed\":[],\"modified\":[]}",
  "comment": "需要添加备注字段"
}
```

**模板统计响应示例：**
```json
{
  "code": 0,
  "data": [
    {
      "templateId": "ecommerce",
      "acceptCount": 45,
      "totalCount": 60,
      "avgRating": 4.2,
      "acceptRate": 0.75
    }
  ]
}
```

### 7. 反馈类型说明

| 类型 | 值 | 说明 |
|------|------|------|
| 直接使用 | accept | AI 配置完全符合需求 |
| 修改后使用 | modify | AI 配置需要小幅修改 |
| 不满意 | reject | AI 配置完全不符合需求 |

### 8. 配置差异计算

**diffConfigs 函数逻辑：**
1. 对比 tableColumns 字段名集合
2. 标记新增字段（final 有，ai 没有）
3. 标记删除字段（ai 有，final 没有）
4. 标记修改字段（字段名相同但 title 或 dataType 不同）

---

## 📁 文件变更清单 (M3.7)

### 新增文件

**后端实体：**
- `backend/src/main/java/com/aimanage/entity/ConfigFeedback.java`

**后端 Repository：**
- `backend/src/main/java/com/aimanage/repository/ConfigFeedbackRepository.java`

**后端 Controller：**
- `backend/src/main/java/com/aimanage/controller/ConfigFeedbackController.java`

**前端组件：**
- `frontend/src/components/xchat/ConfigFeedback.tsx`

**SQL Schema：**
- `backend/sql/v3.0-m3.7-feedback.sql`

### 修改文件

- `frontend/src/components/xchat/XChatPanel.tsx` - 集成反馈功能
- `docs/v3.0/PROGRESS.md` - 更新进度

---

## 📊 组件 Props 接口

### XChatContainer

```typescript
interface XChatContainerProps {
  pageConfig?: PageConfig      // 当前页面配置
  onConfigChange?: (config: Partial<PageConfig>) => void  // 配置变更回调
}
```

### PageConfig

```typescript
interface PageConfig {
  tableName?: string
  tableColumns?: Array<{ field: string; title: string; dataType: string }>
  searchColumns?: string[]
  searchLayout?: 'inline' | 'horizontal' | 'grid'
  features?: {
    create?: boolean
    update?: boolean
    delete?: boolean
  }
}
```

### AiChatRequest (后端)

```java
public class AiChatRequest {
    private String message;
    private Map<String, Object> pageConfig;
    private String context; // 'configuration' | 'action'
}
```

### AiChatResponse (后端)

```java
public class AiChatResponse {
    private String message;
    private Map<String, Object> configChange;
    private String intent; // 'config_modify' | 'chat'
}
```
