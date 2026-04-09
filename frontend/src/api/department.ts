import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export interface DepartmentDTO {
  id?: number;
  parentId?: number;
  deptName: string;
  deptCode?: string;
  leaderName?: string;
  phone?: string;
  email?: string;
  sort?: number;
  status?: number;
  description?: string;
  children?: DepartmentDTO[];
  createdAt?: string;
  updatedAt?: string;
}

// ============== API 方法 ==============
export const departmentApi = {
  // 部门列表
  list: () =>
    request.get<Result<DepartmentDTO[]>>('/api/department/list'),

  // 部门树
  tree: () =>
    request.get<Result<DepartmentDTO[]>>('/api/department/tree'),

  // 部门详情
  get: (id: number) =>
    request.get<Result<DepartmentDTO>>(`/api/department/${id}`),

  // 创建部门
  create: (data: DepartmentDTO) =>
    request.post<Result<DepartmentDTO>>('/api/department/create', data),

  // 更新部门
  update: (data: DepartmentDTO) =>
    request.put<Result<DepartmentDTO>>(`/api/department/${data.id}`, data),

  // 删除部门
  delete: (id: number) =>
    request.delete<Result<void>>(`/api/department/${id}`),
};
