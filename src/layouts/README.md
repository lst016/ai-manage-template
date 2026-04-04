# Layout 布局模式

通过 URL 查询参数切换布局模式，用于 iframe 嵌入场景。

## 模式一览

| 参数 | Header | SideMenu | PageTabs | 适用场景 |
|------|--------|----------|----------|----------|
| 无 | 有 | 有 | 有 | 独立访问，完整后台 |
| `?isIframe=true` | 无 | 无 | 无 | iframe 嵌入单页，只展示内容区 |
| `?isIframeTabPage=true` | 无 | 无 | 有 | iframe 嵌入多页，保留标签栏切换 |

## 使用

```
# 完整模式
http://localhost:3000/operation/paramConfig

# iframe 单页模式（隐藏所有导航）
http://localhost:3000/operation/paramConfig?isIframe=true

# iframe 多页模式（保留标签栏）
http://localhost:3000/operation/paramConfig?isIframeTabPage=true
```

## 参数透传

页面内跳转会自动保留 `isIframe` / `isIframeTabPage` 参数，无需手动传递。

覆盖范围：
- `navigateTo()` — 全局导航函数
- `NavLink` 组件 — 内部调用 `navigateTo`
- `PageTabs` 标签切换/关闭 — `tabKeyToUrl` 内追加参数

工具函数见 `src/utils/navigator.ts`：
- `getIframeParams()` — 从当前 URL 提取 iframe 相关参数
- `appendIframeParams(url)` — 将 iframe 参数追加到目标 URL
