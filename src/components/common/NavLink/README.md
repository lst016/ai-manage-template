# NavLink

路由跳转链接组件，支持 path + query 对象方式传参。

## Props

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| path | string | 是 | 跳转路径，如 `/system/list/detail` |
| query | Record<string, string \| number> | 否 | 查询参数对象，如 `{ chatId: 'abc' }` |
| children | ReactNode | 是 | 显示内容 |
| style | CSSProperties | 否 | 自定义样式 |

## 使用

```tsx
import NavLink from '@/components/common/NavLink'

<NavLink path="/system/list/detail" query={{ chatId: record.chatId }}>
  {record.chatId}
</NavLink>
```
