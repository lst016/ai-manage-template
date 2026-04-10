import request from './request'

// ============ 指标定义 API ============
export interface MetricDefinition {
  id?: number
  name: string
  metricKey: string
  description?: string
  metricType: 'gauge' | 'counter' | 'histogram' | 'summary'
  unit?: string
  tags?: Record<string, string>
  status?: number
  createdAt?: string
  updatedAt?: string
}

export interface MetricDataPoint {
  timestamp: number
  value: number
  tags?: Record<string, string>
}

export interface MetricTimeSeries {
  metricKey: string
  metricName: string
  dataPoints: MetricDataPoint[]
  unit?: string
}

// 获取指标定义列表
export async function getMetricDefinitions(): Promise<MetricDefinition[]> {
  return request('/api/observability/metrics')
}

// 创建指标定义
export async function createMetricDefinition(data: MetricDefinition): Promise<MetricDefinition> {
  return request('/api/observability/metrics', { method: 'POST', data })
}

// 更新指标定义
export async function updateMetricDefinition(id: number, data: MetricDefinition): Promise<MetricDefinition> {
  return request(`/api/observability/metrics/${id}`, { method: 'PUT', data })
}

// 删除指标定义
export async function deleteMetricDefinition(id: number): Promise<void> {
  return request(`/api/observability/metrics/${id}`, { method: 'DELETE' })
}

// 获取指标时序数据
export async function getMetricTimeSeries(
  metricKey: string,
  startTime?: number,
  endTime?: number,
  interval?: string
): Promise<MetricTimeSeries> {
  return request('/api/observability/metrics/timeseries', {
    params: { metricKey, startTime, endTime, interval }
  })
}

// 批量获取指标数据
export async function getMetricsBatch(
  metricKeys: string[],
  startTime?: number,
  endTime?: number
): Promise<MetricTimeSeries[]> {
  return request('/api/observability/metrics/batch', {
    method: 'POST',
    data: { metricKeys, startTime, endTime }
  })
}

// 获取仪表盘汇总数据
export interface DashboardSummary {
  totalMetrics: number
  activeAlerts: number
  healthyServices: number
  unhealthyServices: number
  recentAlerts: AlertEvent[]
  topMetrics: MetricTimeSeries[]
}

export interface AlertEvent {
  id?: number
  alertRuleId?: number
  ruleName?: string
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  status: 'firing' | 'resolved' | 'acknowledged'
  title: string
  description?: string
  metricKey?: string
  metricValue?: number
  threshold?: number
  currentValue?: number
  triggeredAt?: string
  resolvedAt?: string
  acknowledgedAt?: string
  acknowledgedBy?: string
  createdAt?: string
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return request('/api/observability/dashboard/summary')
}
