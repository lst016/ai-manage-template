import request from './request'

// ============ Feature Flag API ============
export type FlagStatus = 'active' | 'inactive' | 'archived'
export type TargetingType = 'all' | 'percentage' | 'user_list' | 'rules'

export interface FeatureFlag {
  id?: number
  key: string
  name: string
  description?: string
  status: FlagStatus
  targetingType: TargetingType
  defaultValue: boolean
  rolloutPercentage?: number
  targetUserIds?: number[]
  rules?: FlagRule[]
  tags?: Record<string, string>
  version?: number
  createdBy?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface FlagRule {
  id?: string
  attribute: string
  operator: 'eq' | 'neq' | 'contains' | 'not_contains' | 'in' | 'not_in' | 'gt' | 'lt' | 'gte' | 'lte'
  values: string[]
  value: boolean
}

export interface FlagTarget {
  id?: number
  flagId: number
  flagKey?: string
  targetType: 'user' | 'group' | 'ip_range'
  targetValue: string
  include: boolean
  createdAt?: string
}

export interface FlagMetrics {
  flagKey: string
  totalExposure: number
  enabledCount: number
  disabledCount: number
  conversionRate?: number
  exposuresByVariant?: Record<string, number>
  timeSeries?: { timestamp: number; enabled: number; disabled: number }[]
}

export interface FlagEvaluation {
  flagKey: string
  enabled: boolean
  value: boolean
  variant?: string
  reason: string
}

// 获取开关列表
export async function getFeatureFlags(params?: {
  status?: FlagStatus
  page?: number
  pageSize?: number
}): Promise<{ items: FeatureFlag[]; total: number }> {
  return request('/api/feature-flag/list', { params })
}

// 获取开关详情
export async function getFeatureFlag(key: string): Promise<FeatureFlag> {
  return request(`/api/feature-flag/${key}`)
}

// 创建开关
export async function createFeatureFlag(data: FeatureFlag): Promise<FeatureFlag> {
  return request('/api/feature-flag/create', { method: 'POST', data })
}

// 更新开关
export async function updateFeatureFlag(key: string, data: Partial<FeatureFlag>): Promise<FeatureFlag> {
  return request(`/api/feature-flag/${key}`, { method: 'PUT', data })
}

// 删除开关
export async function deleteFeatureFlag(key: string): Promise<void> {
  return request(`/api/feature-flag/${key}`, { method: 'DELETE' })
}

// 切换开关状态
export async function toggleFeatureFlag(key: string): Promise<FeatureFlag> {
  return request(`/api/feature-flag/${key}/toggle`, { method: 'POST' })
}

// 评估开关
export async function evaluateFeatureFlag(
  key: string,
  context?: { userId?: number; attributes?: Record<string, any> }
): Promise<FlagEvaluation> {
  return request('/api/feature-flag/evaluate/' + key, { params: context })
}

// 批量评估开关
export async function evaluateFeatureFlags(
  keys: string[],
  context?: { userId?: number; attributes?: Record<string, any> }
): Promise<Record<string, FlagEvaluation>> {
  return request('/api/feature-flag/evaluate/batch', {
    method: 'POST',
    data: { keys, context }
  })
}

// 获取开关统计
export async function getFlagStats(key: string): Promise<FlagMetrics> {
  return request(`/api/feature-flag/stats/${key}`)
}

// 记录曝光/转化
export async function trackFlagEvent(data: {
  flagKey: string
  eventType: 'exposure' | 'conversion'
  userId?: number
  value?: number
  metadata?: Record<string, any>
}): Promise<void> {
  return request('/api/feature-flag/track', { method: 'POST', data })
}

// 获取开关目标规则列表
export async function getFlagTargets(flagKey: string): Promise<FlagTarget[]> {
  return request(`/api/feature-flag/${flagKey}/targets`)
}

// 添加开关目标
export async function addFlagTarget(flagKey: string, data: Partial<FlagTarget>): Promise<FlagTarget> {
  return request(`/api/feature-flag/${flagKey}/targets`, { method: 'POST', data })
}

// 移除开关目标
export async function removeFlagTarget(flagKey: string, targetId: number): Promise<void> {
  return request(`/api/feature-flag/${flagKey}/targets/${targetId}`, { method: 'DELETE' })
}

// 获取开关历史
export async function getFlagHistory(key: string, limit = 50): Promise<FeatureFlag[]> {
  return request(`/api/feature-flag/${key}/history`, { params: { limit } })
}
