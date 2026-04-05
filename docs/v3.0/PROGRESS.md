# V3.0 XChat 全局组件集成 - 项目进度

**更新时间：** 2026-04-05 12:50
**状态:** 🚧 进行中

---

## 📋 任务概述

**任务编号：** M3.1
**任务名称：** XChat 组件集成 Layout，全局可用
**项目路径：** `~/Desktop/agent/projects/ai-manage-template/frontend/src/`

### 背景
V2.0 已完成配置系统。现在需要把 XChat 作为全局组件集成到 Layout，支持配置模式和使用模式。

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

## 📁 文件变更清单

### 新增文件

**前端：**
- `frontend/src/components/xchat/index.tsx`
- `frontend/src/components/xchat/XChatContainer.tsx`
- `frontend/src/components/xchat/XChatPanel.tsx`
- `frontend/src/components/xchat/ConfigPanel.tsx`
- `frontend/src/components/xchat/ModeSwitch.tsx`
- `frontend/src/components/xchat/hooks/useXChat.ts`

**后端：**
- `backend/src/main/java/com/aimanage/dto/AiChatRequest.java`
- `backend/src/main/java/com/aimanage/dto/AiChatResponse.java`
- `backend/src/main/java/com/aimanage/controller/AiChatController.java`

### 修改文件

- `frontend/src/layouts/AppLayout.tsx` - 集成 XChatContainer
- `backend/src/main/java/com/aimanage/service/AiChatService.java` - 新增通用对话方法

### 文档：

- `docs/v3.0/PROGRESS.md` - 本文档

---

## 🔜 后续任务

- [ ] 测试 XChat 浮动按钮显示
- [ ] 测试模式切换
- [ ] 测试抽屉打开/关闭
- [ ] 测试 AI 对话功能
- [ ] 测试配置修改功能
- [ ] Git commit
- [ ] 端到端集成测试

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
