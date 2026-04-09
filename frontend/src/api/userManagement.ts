import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export interface UserDTO {
  id?: number;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  deptId?: number;
  deptName?: string;
  roleIds?: number[];
  roleNames?: string[];
  status?: number;
  avatar?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export interface UserListParams {
  page: number;
  size: number;
  deptId?: number;
  keyword?: string;
  status?: number;
}

export interface UserListResult {
  list: UserDTO[];
  total: number;
  page: number;
  size: number;
}

export interface DeptTreeNode {
  id: number;
  deptName: string;
  parentId?: number;
  children?: DeptTreeNode[];
}

// ============== API 方法 ==============
export const userManagementApi = {
  // 用户列表
  list: (params: UserListParams) =>
    request.get<Result<UserListResult>>('/api/user/list', { params }),

  // 用户详情
  get: (id: number) =>
    request.get<Result<UserDTO>>(`/api/user/${id}`),

  // 创建用户
  create: (data: UserDTO) =>
    request.post<Result<UserDTO>>('/api/user/create', data),

  // 更新用户
  update: (data: UserDTO) =>
    request.put<Result<UserDTO>>(`/api/user/${data.id}`, data),

  // 删除用户
  delete: (id: number) =>
    request.delete<Result<void>>(`/api/user/${id}`),

  // 部门树
  deptTree: () =>
    request.get<Result<DeptTreeNode[]>>('/api/user/dept-tree'),
};
