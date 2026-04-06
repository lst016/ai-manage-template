import request from './request';
import type { Result } from './request';

export interface TenantDTO {
  id?: number;
  tenantCode: string;
  tenantName: string;
  tenantType?: number;
  status?: number;
  logo?: string;
  contactUser?: string;
  contactPhone?: string;
  contactEmail?: string;
  expireTime?: string;
  maxUsers?: number;
  description?: string;
}

export const tenantApi = {
  list: () => request.get<Result<TenantDTO[]>>('/api/tenant/list'),
  get: (id: number) => request.get<Result<TenantDTO>>(`/api/tenant/${id}`),
  create: (data: TenantDTO) => request.post<Result<TenantDTO>>('/api/tenant/create', data),
  update: (data: TenantDTO) => request.put<Result<TenantDTO>>('/api/tenant/update', data),
  delete: (id: number) => request.delete<Result<void>>(`/api/tenant/${id}`),
  updateStatus: (id: number, status: number) => request.put<Result<void>>(`/api/tenant/${id}/status?status=${status}`),
};
