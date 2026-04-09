import request from './request';

export interface TenantConfig {
  id?: number;
  tenantId: number;
  configKey: string;
  configValue: string;
  configType: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const tenantConfigApi = {
  list: (tenantId: number) =>
    request.get<Record<string, string>>(`/tenant-config/${tenantId}`),

  listFull: (tenantId: number) =>
    request.get<TenantConfig[]>(`/tenant-config/${tenantId}/list`),

  get: (tenantId: number, key: string) =>
    request.get<TenantConfig>(`/tenant-config/${tenantId}/${key}`),

  set: (tenantId: number, key: string, data: { value: string; type?: string; description?: string }) =>
    request.post<TenantConfig>(`/tenant-config/${tenantId}/${key}`, data),

  remove: (tenantId: number, key: string) =>
    request.delete<{ success: boolean }>(`/tenant-config/${tenantId}/${key}`),
};
