# 前端架构文档 - 路由与菜单系统

> 分析时间：2026-04-04  
> 项目路径：`~/Desktop/agent/projects/ai-manage-template/src/`

---

## 1. Menu 接口

### 接口地址与返回格式

```typescript
// useAuthStore.initialize()
const permissionPaths = await request.get<string[], string[]>('/menu')
```

**返回值类型：** `string[]`（权限路径数组）

**示例：**
```json
["dashboard", "system/list", "system/list/add", "operation/paramConfig"]
```

### 作用

`permissionPaths` 用于控制：
- **菜单过滤**：`SideMenu` 通过 `buildPageTree(metas, permissionPaths)` 只显示有权限的菜单项
- **路由守卫**：`checkPathPermission(path)` 检查路径是否在白名单（含 `/404`、`/login`、`/main`）

---

## 2. 页面路由注册流程

### 核心链路

```
pages/*.tsx
    ↓ (import.meta.glob 批量加载，eager)
pageModules.ts
    ↓ (definePageMeta 在模块顶层调用)
usePageStore.metas (全局状态)
    ↓
routes/index.tsx → React Router
```

### 详细步骤

**Step 1: 批量加载页面模块**

```typescript
// pageModules.ts
const modules = import.meta.glob('../pages/**/*.tsx', { eager: true })
```

使用 Vite 的 `import.meta.glob` 特性，扫描 `src/pages/` 下所有 `.tsx` 文件并**立即同步加载**。

**Step 2: 路径推导**

```typescript
function getRoutePath(p: string) {
  // '../pages/system/list/add.tsx' → 'system/list/add'
  // '../pages/Dashboard.tsx' → 'dashboard'
  // '../pages/system/list/index.tsx' → 'system/list'
}
```

规则：
- 文件名 `index.tsx` → 目录名作为路径（无末尾段）
- 普通文件 `list.tsx` → `list`
- 首字母小写，多段用 `/` 连接

**Step 3: 页面元数据注册（definePageMeta）**

每个页面组件在文件**顶层**调用：

```typescript
// Dashboard.tsx
definePageMeta({ path: 'dashboard', title: '首页', isMenu: true, icon: <Icon /> })
```

`definePageMeta` 内部调用 `usePageStore.getState().setMeta(finalMeta)`，将元数据存入 `usePageStore.metas`（**同步执行**）。

**Step 4: 路由表生成**

```typescript
// pageModules.ts
export const pageRoutes = entries  // [{ id, path, element }, ...]
export const pageComponentMap = {}  // { path: Component }

entries.forEach(({ id, path, element }) => {
  pageComponentMap[path] = Comp
})
```

**Step 5: 路由挂载**

```typescript
// routes/index.tsx
export const routes = [
  { path: '/', element: <Layout />, children: [...pageRoutes] },
  { path: '/loginCallback', element: <LoginCallback /> },
  { path: '*', element: <Navigate to="/" replace /> }
]
```

---

## 3. definePageMeta 详解

### 函数签名

```typescript
export function definePageMeta(meta: DefinePageMetaInput) {
  // meta: { path, title, icon?, isMenu?, permission?, parent?, params?, hidden?, multiOpen?, i18n? }
}
```

### 核心逻辑

```typescript
export function definePageMeta(meta: DefinePageMetaInput) {
  // 1. 规范化路径
  const path = meta.path.replace(/^\/+/, '')
  const parent = meta.parent ?? (path.includes('/') ? path.split('/').slice(0, -1).join('/') : undefined)

  // 2. 注入 i18n 资源（如有）
  if (meta.i18n) {
    for (const [lang, translations] of Object.entries(meta.i18n)) {
      i18n.addResourceBundle(lang, 'translation', translations, true, true)
    }
  }

  // 3. 写入全局 store
  const { i18n: _, ...rest } = meta
  const finalMeta = { ...rest, path, parent }
  usePageStore.getState().setMeta(finalMeta)  // ← 同步写入
  return finalMeta
}
```

### 调用时机

**在 React 组件外部、文件顶层调用**。因为：
- `import.meta.glob` 是 eager 的，文件加载时就执行了
- `definePageMeta` 在模块加载阶段同步执行，将元数据写入 store
- 此时组件尚未挂载，但 store 已准备好所有页面的元数据

### PageMeta 数据结构

```typescript
interface PageMeta {
  path: string          // 路径（无前导/），如 'system/list'
  title: string         // 标题（i18n key）
  icon?: React.ReactNode // 菜单图标
  isMenu?: boolean      // 是否在菜单显示
  permission?: string   // 权限标识
  parent?: string       // 父路径（无前导/），如 'system'
  params?: Record<string, 'string'|'number'|'boolean'>  // 路径参数定义
  hidden?: boolean      // 是否隐藏（不出现在菜单也不可访问）
  multiOpen?: boolean   // 是否支持同路径多开（带不同 query）
}
```

---

## 4. 页面缓存（KeepAlive）

### 原理

`KeepAlive` 渲染 `usePageStore.tabs` 中**所有已打开的 tab**，但通过 CSS `display: none` 隐藏非活跃 tab：

```tsx
// KeepAlive.tsx
{tabs.map((tab) => (
  <TabPane
    key={tab.tabKey}
    tab={tab}
    active={tab.tabKey === activeTab}  // 非活跃的 display:none
  >
    {createElement(pageComponentMap[tab.path])}
  </TabPane>
))}
```

### TabItem 结构

```typescript
interface TabItem {
  path: string                    // 页面路径（对应 pageComponentMap 的 key）
  tabKey: string                  // tab 唯一标识（path 或 path+query）
  title: string                   // tab 标题
  query?: Record<string, string> // URL query 参数
  closable?: boolean              // 是否可关闭（默认 true，首页不可关闭）
  multiOpen?: boolean             // 是否支持多开
}
```

### tabKey 生成规则

```typescript
function buildTabKey(path, query, multiOpen) {
  if (!multiOpen || !query || Object.keys(query).length === 0)
    return path  // 普通页面直接用 path
  // 多开模式：用 query 排序后拼接
  return `${path}?${Object.keys(query).sort().map(k => `${k}=${query[k]}`).join('&')}`
}
```

---

## 5. 侧边栏菜单（SideMenu）

### 数据流

```
usePageStore.metas (所有页面元数据)
    ↓
buildPageTree(metas, permissionPaths)  // 过滤：权限∩isMenu∩!hidden
    ↓
PageTreeNode[] (树形结构)
    ↓
toMenuItems() → AntD Menu items
    ↓
<Menu onClick={navigate(key)} />
```

### 树构建逻辑

```typescript
export function buildPageTree(metas, permissionPaths): PageTreeNode[] {
  // 1. 过滤：只在权限列表中 + isMenu + !hidden
  const all = Object.values(metas).filter(m =>
    permissionPaths.includes(m.path) && !m.hidden && m.isMenu
  )

  // 2. 建 Map
  const map = new Map(all.map(m => [m.path, { ...m, children: [] }]))

  // 3. 建立父子关系
  for (const node of map.values()) {
    if (node.parent && map.has(node.parent)) {
      map.get(node.parent).children.push(node)
    } else {
      roots.push(node)  // 顶层节点
    }
  }
  return roots
}
```

---

## 6. 循环依赖分析

### 潜在循环依赖路径

```
pageModules.ts
  ↓ imports pages/*.tsx
pages/Dashboard.tsx
  ↓ calls definePageMeta
definePageMeta.ts
  ↓ imports usePageStore
usePageStore.ts
  ↓ imports types/pageMeta
types/pageMeta.d.ts
  ↓ (no反向依赖) → safe
```

### 结论：**无循环依赖**

`types/pageMeta.d.ts` 是纯类型定义，不依赖任何 store 或业务模块。数据流是单向的：

```
pages/*.tsx → pageModules → usePageStore → components
```

### 各模块依赖关系

| 文件 | 依赖 | 被依赖 |
|------|------|--------|
| `pageModules.ts` | `pages/*.tsx` | `routes/index.tsx`, `KeepAlive.tsx` |
| `definePageMeta.ts` | `usePageStore`, `i18n` | `pages/*.tsx` |
| `usePageStore.ts` | `types/pageMeta` | `definePageMeta`, `SideMenu`, `KeepAlive`, `usePageMeta` |
| `useAuthStore.ts` | (无循环) | — |
| `SideMenu.tsx` | `usePageStore`, `useAuthStore` | — |
| `KeepAlive.tsx` | `pageComponentMap` | — |
| `routes/index.tsx` | `pageModules` | — |

---

## 7. 关键设计决策

### 为什么用 eager glob 而不是懒加载？

- `definePageMeta` 需要在模块加载时**同步**注册元数据
- 懒加载会导致元数据注册时机不确定，影响菜单和权限的初始化
- 当前页面数量可控，eager 加载首屏性能可接受

### 为什么元数据存在 Zustand store 里？

- 多组件需要访问（SideMenu、KeepAlive、usePageMeta）
- 避免层层 prop drilling
- `shallow` 比较确保不必要的重渲染

### 多开（multiOpen）设计

`multiOpen: true` 的页面（如详情页），同一个 path 可以打开多个 tab，通过 `tabKey = path + query` 区分，保证用户可以在多个详情页之间切换而不互相覆盖。

---

## 8. 文件清单

| 文件 | 职责 |
|------|------|
| `routes/index.tsx` | 根路由配置，Layout 包裹 |
| `routes/pageModules.ts` | glob 加载页面，生成路由表 + pageComponentMap |
| `hooks/definePageMeta.ts` | 页面元数据注册（调用 setMeta） |
| `hooks/usePageMeta.ts` | 组件内获取当前页面元数据 |
| `store/usePageStore.ts` | 页面状态（metas/tabs/activeTab）+ buildPageTree |
| `store/useAuthStore.ts` | 认证状态，initialize() 调用 /menu 接口 |
| `components/layout/SideMenu.tsx` | 侧边栏菜单，基于 PageTreeNode 渲染 |
| `components/layout/KeepAlive.tsx` | 多 tab 页面缓存（非活跃 display:none） |
| `pageMeta/registry.ts` | 页面节点树管理（registerPages/getPageByKey） |
| `types/pageMeta.d.ts` | PageMeta / PageTreeNode / DefinePageMetaInput 类型 |
