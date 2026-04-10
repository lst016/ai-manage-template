import request from '@/request'
import {normalizeSpringPage, parseJson, stringifyJson, toBackendPage, unwrapNested} from './opsCommon'
import type {NormalizedPage, SpringPage} from './opsCommon'

export type IncidentSeverity = 'P1' | 'P2' | 'P3' | 'P4'
export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED'

export interface Incident {
  id?: number
  incidentKey?: string
  title: string
  description?: string
  severity: IncidentSeverity
  status: IncidentStatus
  priority?: number | null
  incidentType?: string
  affectedService?: string
  affectedComponent?: string
  assignedTo?: number | null
  assignedName?: string
  reporterId?: number | null
  reporterName?: string
  resolvedAt?: string
  closedAt?: string
  durationMinutes?: number | null
  createdAt?: string
  updatedAt?: string
}

export interface IncidentTimelineEntry {
  id?: number
  incidentId?: number
  timelineType: string
  content?: string
  oldValue?: string | null
  newValue?: string | null
  actorId?: number | null
  actorName?: string
  isInternal?: boolean
  attachments?: string | null
  createdAt?: string
}

export interface IncidentActionItem {
  description: string
  owner?: string
  dueDate?: string
  status?: string
}

export interface IncidentPostmortem {
  id?: number
  incidentId?: number
  incidentTitle?: string
  summary?: string
  impact?: string
  rootCause?: string
  timelineDetail?: string
  lessonsLearned?: string
  actionItems?: string
  contributingFactors?: string
  detectionMethod?: string
  timeToDetectMinutes?: number | null
  timeToResolveMinutes?: number | null
  status?: string
  authorId?: number | null
  authorName?: string
  reviewerId?: number | null
  reviewedAt?: string
  publishedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface IncidentPostmortemFormValues extends Omit<IncidentPostmortem, 'actionItems'> {
  actionItemsList: IncidentActionItem[]
}

export interface IncidentStats {
  total: number
  open: number
  investigating: number
  resolved: number
  p1: number
  p2: number
}

export interface IncidentQuery {
  status?: IncidentStatus
  severity?: IncidentSeverity
  page?: number
  pageSize?: number
}

export async function listIncidents(params?: IncidentQuery): Promise<NormalizedPage<Incident>> {
  const response = await request.get<SpringPage<Incident>>('/api/incident/list', {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 10,
      status: params?.status,
      severity: params?.severity,
    },
  })
  return normalizeSpringPage(response)
}

export function getIncident(id: number) {
  return request.get<Incident>(`/api/incident/${id}`)
}

export async function createIncident(payload: Incident) {
  const response = await request.post('/api/incident/create', payload)
  return unwrapNested<Incident>(response, 'incident')
}

export async function updateIncident(id: number, payload: Incident) {
  const response = await request.put(`/api/incident/${id}`, payload)
  return unwrapNested<Incident>(response, 'incident')
}

export function deleteIncident(id: number) {
  return request.delete(`/api/incident/${id}`)
}

export async function assignIncident(
  id: number,
  payload: {assigneeId?: number | null; assigneeName?: string; actorId?: number; actorName?: string}
) {
  const response = await request.post(`/api/incident/${id}/assign`, payload)
  return unwrapNested<Incident>(response, 'incident')
}

export function getIncidentTimeline(id: number) {
  return request.get<IncidentTimelineEntry[]>(`/api/incident/${id}/timeline`)
}

export async function addIncidentTimelineEntry(
  id: number,
  payload: {content: string; actorId?: number; actorName?: string; isInternal?: boolean}
) {
  const response = await request.post(`/api/incident/${id}/timeline`, payload)
  return unwrapNested<IncidentTimelineEntry>(response, 'entry')
}

export function getIncidentPostmortem(id: number) {
  return request.get<IncidentPostmortem | null>(`/api/incident/${id}/postmortem`)
}

export async function createIncidentPostmortem(id: number, payload: IncidentPostmortem) {
  const response = await request.post(`/api/incident/${id}/postmortem`, payload)
  return unwrapNested<IncidentPostmortem>(response, 'postmortem')
}

export async function updateIncidentPostmortem(postmortemId: number, payload: IncidentPostmortem) {
  const response = await request.put(`/api/incident/postmortem/${postmortemId}`, payload)
  return unwrapNested<IncidentPostmortem>(response, 'postmortem')
}

export function getIncidentStats() {
  return request.get<IncidentStats>('/api/incident/stats')
}

export function parseIncidentActionItems(value?: string | null) {
  return parseJson<IncidentActionItem[]>(value, [])
}

export function toIncidentPostmortemFormValues(postmortem?: IncidentPostmortem | null): IncidentPostmortemFormValues {
  return {
    ...postmortem,
    actionItemsList: parseIncidentActionItems(postmortem?.actionItems),
  }
}

export function toIncidentPostmortemPayload(values: IncidentPostmortemFormValues): IncidentPostmortem {
  return {
    ...values,
    actionItems: stringifyJson(values.actionItemsList),
  }
}
