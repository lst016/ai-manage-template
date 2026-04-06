// 角色 DTO
export interface RoleDTO {
  id?: number;
  roleCode: string;
  roleName: string;
  tenantId?: number;
  roleType?: number;   // 1=超级管理员, 2=普通角色
  status?: number;     // 1=正常, 0=禁用
  roleSort?: number;
  dataScope?: number;  // 1=全部, 2=本部门, 3=本部门及以下, 4=仅本人, 5=自定义
  menuIds?: string;
  description?: string;
}

// 权限 DTO（菜单树）
export interface PermissionDTO {
  id: number;
  permissionCode: string;
  permissionName: string;
  parentId?: number;
  permissionType?: number;  // 1=目录, 2=菜单, 3=按钮
  path?: string;
  component?: string;
  icon?: string;
  menuSort?: number;
  isVisible?: number;
  status?: number;
  children?: PermissionDTO[];
}

// 角色类型选项
export const ROLE_TYPE_OPTIONS = [
  { label: '超级管理员', value: 1 },
  { label: '普通角色', value: 2 },
];

// 状态选项
export const STATUS_OPTIONS = [
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 },
];

// 数据范围选项
export const DATA_SCOPE_OPTIONS = [
  { label: '全部数据', value: 1 },
  { label: '本部门', value: 2 },
  { label: '本部门及以下', value: 3 },
  { label: '仅本人', value: 4 },
  { label: '自定义', value: 5 },
];

// 角色类型映射
export const ROLE_TYPE_MAP: Record<number, string> = {
  1: '超级管理员',
  2: '普通角色',
};

// 状态映射
export const STATUS_MAP: Record<number, string> = {
  1: '正常',
  0: '禁用',
};

// 数据范围映射
export const DATA_SCOPE_MAP: Record<number, string> = {
  1: '全部数据',
  2: '本部门',
  3: '本部门及以下',
  4: '仅本人',
  5: '自定义',
};
