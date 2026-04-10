import request from '@/request'

// ==================== Types ====================
export interface ChatbotFlow {
  id?: number
  name: string
  description?: string
  flowKey: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  version?: number
  variables?: string
  settings?: string
  executionCount?: number
  avgDurationMs?: number
  successRate?: number
  isActive?: boolean
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface ChatbotNode {
  id?: number
  flowId: number
  nodeKey: string
  nodeType: 'WELCOME' | 'INTENT' | 'RICH_RESPONSE' | 'CONDITION' | 'BRANCH' | 'ACTION' | 'END'
  positionX?: number
  positionY?: number
  config?: string
  outputMapping?: string
  description?: string
  timeoutMs?: number
  retryCount?: number
  isEnabled?: boolean
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface ChatbotEdge {
  id?: number
  flowId: number
  sourceNodeId: number
  targetNodeId: number
  edgeType?: string
  conditionExpr?: string
  isEnabled?: boolean
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface ChatbotIntent {
  id?: number
  flowId: number
  intentKey: string
  intentName: string
  description?: string
  patterns: string
  priority?: number
  requiredEntities?: string
  responseTemplate?: string
  actionConfig?: string
  isActive?: boolean
  matchCount?: number
  successCount?: number
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface ChatbotEntity {
  id?: number
  flowId: number
  entityKey: string
  entityName: string
  entityType?: string
  extractionRule: string
  synonyms?: string
  regexPattern?: string
  dictValues?: string
  isRequired?: boolean
  validationRule?: string
  promptTemplate?: string
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface ChatbotExecuteRequest {
  sessionKey?: string
  flowId: number
  userId?: number
  userName?: string
  channel?: string
  message: string
  context?: Record<string, unknown>
}

export interface ChatbotExecuteResponse {
  sessionKey: string
  message: string
  contentType: string
  metadata?: Record<string, unknown>
  sessionContext?: Record<string, unknown>
  currentNodeId?: number
  status: string
  isEnd?: boolean
}

export interface ChatbotMessage {
  id?: number
  sessionId: number
  nodeId?: number
  direction: 'IN' | 'OUT'
  content: string
  contentType?: string
  metadata?: string
  isError?: boolean
  latencyMs?: number
  userId?: number
  createdAt?: string
}

// ==================== Flow API ====================
export const getAllFlows = () => request.get<ChatbotFlow[]>('/chatbot/flows')

export const getFlowById = (id: number) => request.get<ChatbotFlow>(`/chatbot/flows/${id}`)

export const getFlowByKey = (flowKey: string) =>
  request.get<ChatbotFlow>(`/chatbot/flows/key/${flowKey}`)

export const createFlow = (data: Partial<ChatbotFlow>) =>
  request.post<ChatbotFlow>('/chatbot/flows', data)

export const updateFlow = (id: number, data: Partial<ChatbotFlow>) =>
  request.put<ChatbotFlow>(`/chatbot/flows/${id}`, data)

export const deleteFlow = (id: number) => request.delete(`/chatbot/flows/${id}`)

export const getFlowGraph = (flowId: number) =>
  request.get<{ nodes: ChatbotNode[]; edges: ChatbotEdge[] }>(`/chatbot/flows/${flowId}/graph`)

// ==================== Node API ====================
export const getNodes = (flowId: number) =>
  request.get<ChatbotNode[]>(`/chatbot/flows/${flowId}/nodes`)

export const addNode = (flowId: number, data: Partial<ChatbotNode>) =>
  request.post<ChatbotNode>(`/chatbot/flows/${flowId}/nodes`, data)

export const updateNode = (nodeId: number, data: Partial<ChatbotNode>) =>
  request.put<ChatbotNode>(`/chatbot/nodes/${nodeId}`, data)

export const deleteNode = (nodeId: number) => request.delete(`/chatbot/nodes/${nodeId}`)

// ==================== Edge API ====================
export const getEdges = (flowId: number) =>
  request.get<ChatbotEdge[]>(`/chatbot/flows/${flowId}/edges`)

export const addEdge = (flowId: number, data: Partial<ChatbotEdge>) =>
  request.post<ChatbotEdge>(`/chatbot/flows/${flowId}/edges`, data)

export const deleteEdge = (edgeId: number) => request.delete(`/chatbot/edges/${edgeId}`)

// ==================== Intent API ====================
export const getIntents = (flowId: number) =>
  request.get<ChatbotIntent[]>(`/chatbot/flows/${flowId}/intents`)

export const createIntent = (flowId: number, data: Partial<ChatbotIntent>) =>
  request.post<ChatbotIntent>(`/chatbot/flows/${flowId}/intents`, data)

export const updateIntent = (intentId: number, data: Partial<ChatbotIntent>) =>
  request.put<ChatbotIntent>(`/chatbot/intents/${intentId}`, data)

export const deleteIntent = (intentId: number) => request.delete(`/chatbot/intents/${intentId}`)

// ==================== Entity API ====================
export const getEntities = (flowId: number) =>
  request.get<ChatbotEntity[]>(`/chatbot/flows/${flowId}/entities`)

export const createEntity = (flowId: number, data: Partial<ChatbotEntity>) =>
  request.post<ChatbotEntity>(`/chatbot/flows/${flowId}/entities`, data)

export const deleteEntity = (entityId: number) => request.delete(`/chatbot/entities/${entityId}`)

// ==================== Dialogue Execution API ====================
export const executeDialogue = (data: ChatbotExecuteRequest) =>
  request.post<ChatbotExecuteResponse>('/chatbot/execute', data)

export const getSessionHistory = (sessionKey: string) =>
  request.get<ChatbotMessage[]>(`/chatbot/sessions/${sessionKey}/history`)
