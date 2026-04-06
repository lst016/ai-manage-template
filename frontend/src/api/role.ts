import request from './request';
import type { Result } from './request';

export interface RoleDTO {
  id?: number;
  roleCode: string;
  roleName: string;
  tenantId?: number;
  roleType?: number;
  status?: number;
  roleSort?: number;
  dataScope?: number;
  menuIds?: string;
  description?: string;
}

export interface PermissionDTO {
  id: number;
  permissionCode: string;
  permissionName: string;
  parentId?: number;
  permissionType?: number;
  path?: string;
  component?: string;
  icon?: string;
  menuSort?: number;
  isVisible?: number;
  status?: number;
  children?: PermissionDTO[];
}

export const roleApi = {
  list: () => request.get<Result<RoleDTO[]>>('/api/role/list'),
  get: (id: number) => request.get<Result<RoleDTO>>(`/api/role/${id}`),
  create: (data: RoleDTO) => request.post<Result<RoleDTO>>('/api/role/create', data),
  update: (data: RoleDTO) => request.put<Result<RoleDTO>>('/api/role/update', data),
  delete: (id: number) => request.delete<Result<void>>(`/api/role/${id}`),
  getPermissions: (id: number) => request.get<Result<string[]>>(`/api/role/${id}/permissions`),
  updatePermissions: (id: number, permissionCodes: string[]) =>
    request.put<Result<void>>(`/api/role/${id}/permissions`, { permissionCodes }),
  menuTree: () => request.get<Result<PermissionDTO[]>>('/api/role/menu/tree'),
};
