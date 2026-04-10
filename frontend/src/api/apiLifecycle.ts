import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export type ApiTier = 'stable' | 'beta' | 'deprecated' | 'legacy';
export type VersionStatus = 'active' | 'deprecated' | 'retired';

export interface ApiVersionDTO {
  id?: number;
  apiKey: string;
  apiName: string;
  version: string;
  status: VersionStatus;
  tier: ApiTier;
  deprecateAt?: string;
  retireAt?: string;
  changelog?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiVersionListParams {
  page: number;
  size: number;
  tier?: ApiTier;
  status?: VersionStatus;
  keyword?: string;
}

export interface ApiVersionListResult {
  list: ApiVersionDTO[];
  total: number;
  page: number;
  size: number;
}

export interface DeprecateParams {
  apiKey: string;
  version: string;
  deprecateAt?: string;
  retireAt?: string;
  reason?: string;
}

export interface TierInfo {
  apiKey: string;
  currentTier: ApiTier;
  versionCount: number;
  activeVersions: number;
}

// ============== API 方法 ==============
export const apiLifecycleApi = {
  // 获取版本列表
  listVersions: (params: ApiVersionListParams) =>
    request.get<Result<ApiVersionListResult>>('/api/api-lifecycle/versions', { params }),

  // 创建新版本
  createVersion: (data: Partial<ApiVersionDTO>) =>
    request.post<Result<ApiVersionDTO>>('/api/api-lifecycle/version/create', data),

  // 废弃版本
  deprecate: (data: DeprecateParams) =>
    request.post<Result<void>>('/api/api-lifecycle/deprecate', data),

  // 获取 API 层级信息
  getTier: (apiKey: string) =>
    request.get<Result<TierInfo>>(`/api/api-lifecycle/tier/${apiKey}`),

  // 更新版本信息
  updateVersion: (id: number, data: Partial<ApiVersionDTO>) =>
    request.put<Result<ApiVersionDTO>>(`/api/api-lifecycle/version/${id}`, data),

  // 删除版本
  deleteVersion: (id: number) =>
    request.delete<Result<void>>(`/api/api-lifecycle/version/${id}`),
};
