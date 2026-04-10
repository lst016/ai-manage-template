import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export interface SearchParams {
  q: string;
  index?: string;
  from?: number;
  size?: number;
  sort?: string;
  filters?: Record<string, any>;
}

export interface SearchHit {
  _index: string;
  _id: string;
  _score: number;
  _source: Record<string, any>;
}

export interface SearchResult {
  hits: SearchHit[];
  total: number;
  took: number;
  aggregations?: Record<string, any>;
}

export interface IndexInfo {
  indexName: string;
  docCount: number;
  sizeInBytes: number;
  health: 'green' | 'yellow' | 'red';
  alias?: string[];
  createdAt?: string;
}

export interface RefreshResult {
  indexName: string;
  refreshed: boolean;
  took: number;
}

// ============== API 方法 ==============
export const esSearchApi = {
  // 搜索
  search: (params: SearchParams) =>
    request.get<Result<SearchResult>>('/api/search', { params }),

  // 获取索引列表
  listIndexes: () =>
    request.get<Result<IndexInfo[]>>('/api/es/indexes'),

  // 获取索引详情
  getIndex: (indexName: string) =>
    request.get<Result<IndexInfo>>(`/api/es/index/${indexName}`),

  // 刷新索引
  refreshIndex: (tableName: string) =>
    request.post<Result<RefreshResult>>(`/api/es/index/${tableName}/refresh`),

  // 获取索引映射
  getMapping: (indexName: string) =>
    request.get<Result<Record<string, any>>>(`/api/es/index/${indexName}/mapping`),

  // 获取索引统计
  getStats: (indexName: string) =>
    request.get<Result<Record<string, any>>>(`/api/es/index/${indexName}/stats`),
};
