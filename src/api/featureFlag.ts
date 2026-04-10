import request from '@/request'
import {normalizeSpringPage, toBackendPage, unwrapNested} from './opsCommon'
import type {NormalizedPage, SpringPage} from './opsCommon'

export interface FeatureFlag {
  id?: number
  flagKey: string
  flagName: string
  description?: string
  flagType: string
  defaultValue?: string
  enabled?: boolean
  rolloutPercentage?: number | null
  environment?: string
  tags?: string
  metadata?: string
  createdAt?: string
  updatedAt?: string
}

export interface FlagTarget {
  id?: number
  flagId?: number
  targetType: string
  targetKey?: string
  targetValue?: string
  rolloutOrder?: number | null
  description?: string
  enabled?: boolean
  createdAt?: string
}

export interface FlagExposureLog {
  id?: number
  flagKey?: string
  userId?: string
  sessionId?: string
  exposureValue?: string
  conversionValue?: string
  variant?: string
  exposureTime?: string
  conversionTime?: string
  metadata?: string
}

export interface FeatureFlagStats {
  flagKey: string
  totalExposures: number
  enabledExposures: number
  controlExposures: number
  conversionRate: string
}

export interface FeatureFlagEvaluation {
  key: string
  enabled: boolean
  userId?: string
}

export function listFeatureFlags() {
  return request.get<FeatureFlag[]>('/api/feature-flag/list')
}

export function getFeatureFlag(flagKey: string) {
  return request.get<FeatureFlag>(`/api/feature-flag/${flagKey}`)
}

export async function createFeatureFlag(payload: FeatureFlag) {
  const response = await request.post('/api/feature-flag/create', payload)
  return unwrapNested<FeatureFlag>(response, 'flag')
}

export async function updateFeatureFlag(flagKey: string, payload: FeatureFlag) {
  const response = await request.put(`/api/feature-flag/${flagKey}`, payload)
  return unwrapNested<FeatureFlag>(response, 'flag')
}

export function deleteFeatureFlag(flagKey: string) {
  return request.delete(`/api/feature-flag/${flagKey}`)
}

export function toggleFeatureFlag(flagKey: string, enabled: boolean) {
  return request.post(`/api/feature-flag/${flagKey}/toggle`, {enabled})
}

export function evaluateFeatureFlag(
  flagKey: string,
  params?: {userId?: string; sessionId?: string; ipAddress?: string}
) {
  return request.get<FeatureFlagEvaluation>(`/api/feature-flag/evaluate/${flagKey}`, {params})
}

export function getFeatureFlagStats(flagKey: string) {
  return request.get<FeatureFlagStats>(`/api/feature-flag/stats/${flagKey}`)
}

export async function getFeatureFlagExposures(
  flagKey: string,
  params?: {page?: number; pageSize?: number}
): Promise<NormalizedPage<FlagExposureLog>> {
  const response = await request.get<SpringPage<FlagExposureLog>>(`/api/feature-flag/${flagKey}/exposures`, {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 20,
    },
  })
  return normalizeSpringPage(response)
}

export function getFeatureFlagTargets(flagKey: string) {
  return request.get<FlagTarget[]>(`/api/feature-flag/${flagKey}/targets`)
}

export async function addFeatureFlagTarget(flagKey: string, payload: FlagTarget) {
  const response = await request.post(`/api/feature-flag/${flagKey}/targets`, payload)
  return unwrapNested<FlagTarget>(response, 'target')
}

export function deleteFeatureFlagTarget(targetId: number) {
  return request.delete(`/api/feature-flag/targets/${targetId}`)
}

export function trackFeatureFlagEvent(payload: {
  flagKey: string
  userId?: string
  sessionId?: string
  type: 'exposure' | 'conversion'
  variant?: string
  conversionValue?: string
}) {
  return request.post('/api/feature-flag/track', payload)
}
