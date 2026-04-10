import request from '@/request'
import {listAlertChannels, listAlertEvents, listAlertRules, getAlertStats} from './alert'
import {unwrapNested} from './opsCommon'

export interface MetricDefinition {
  id?: number
  metricName: string
  metricKey: string
  description?: string
  metricType: string
  unit?: string
  labels?: string
  minValue?: number | string | null
  maxValue?: number | string | null
  aggregationMethod?: string
  dataSource?: string
  queryTemplate?: string
  collectionInterval?: number | null
  retentionDays?: number | null
  enabled?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface DashboardSummary {
  metrics: MetricDefinition[]
  enabledMetricCount: number
  enabledRuleCount: number
  channelCount: number
  stats: Awaited<ReturnType<typeof getAlertStats>>
  recentEvents: Awaited<ReturnType<typeof listAlertEvents>>['items']
}

export function listMetricDefinitions() {
  return request.get<MetricDefinition[]>('/api/observability/metrics')
}

export async function createMetricDefinition(payload: MetricDefinition) {
  const response = await request.post('/api/observability/metrics', payload)
  return unwrapNested<MetricDefinition>(response, 'metric')
}

export async function updateMetricDefinition(id: number, payload: MetricDefinition) {
  const response = await request.put(`/api/observability/metrics/${id}`, payload)
  return unwrapNested<MetricDefinition>(response, 'metric')
}

export function deleteMetricDefinition(id: number) {
  return request.delete(`/api/observability/metrics/${id}`)
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [metrics, rules, channels, stats, events] = await Promise.all([
    listMetricDefinitions(),
    listAlertRules(),
    listAlertChannels(),
    getAlertStats(),
    listAlertEvents({page: 1, pageSize: 8}),
  ])

  return {
    metrics,
    enabledMetricCount: metrics.filter((item) => item.enabled).length,
    enabledRuleCount: rules.filter((item) => item.enabled).length,
    channelCount: channels.length,
    stats,
    recentEvents: events.items,
  }
}
