# PermissionWrapper

按路由权限控制子内容是否渲染，依赖 `useAuthStore.checkPathPermission`。

## Props

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| path | string \| string[] | 是 | 权限路径，数组时命中其一即展示 |
| children | ReactNode | - | 有权限时渲染的内容 |

## 用法

```tsx
import PermissionWrapper from '@/components/common/permissionWrapper'

<PermissionWrapper path="/admin/user">
  <Button>仅管理员可见</Button>
</PermissionWrapper>

<PermissionWrapper path={['/report/export', '/report/download']}>
  <Button>有导出或下载权限时可见</Button>
</PermissionWrapper>
```
