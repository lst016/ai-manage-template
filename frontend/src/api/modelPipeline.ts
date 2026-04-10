import { request } from './request';

// ==================== Model Pipeline Types ====================
export type NodeType = 'MODEL' | 'ROUTER' | 'ENSEMBLE' | 'TRANSFORM';

export interface PipelineNode {
  id?: number;
  pipelineId: number;
  name: string;
  nodeType: NodeType;
  config: Record<string, any>;
  positionX: number;
  positionY: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pipeline {
  id?: number;
  name: string;
  description?: string;
  nodes?: PipelineNode[];
  edges?: PipelineEdge[];
  status?: 'draft' | 'active' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface PipelineEdge {
  id?: number;
  pipelineId: number;
  sourceNodeId: number;
  targetNodeId: number;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface PipelineExecution {
  id?: number;
  pipelineId: number;
  status?: 'pending' | 'running' | 'completed' | 'failed';
  inputData?: Record<string, any>;
  outputData?: Record<string, any>;
  errorMessage?: string;
  durationMs?: number;
  startedAt?: string;
  completedAt?: string;
}

export interface RouterRule {
  id?: number;
  pipelineId: number;
  name: string;
  conditions: Record<string, any>;
  targetNodeId?: number;
}

// ==================== Model Pipeline API ====================
export const modelPipelineApi = {
  // Pipeline operations
  pipeline: {
    list: () => request.get<Pipeline[]>('/model-pipeline/pipelines/list'),
    create: (data: Partial<Pipeline>) => request.post<{ id: number }>('/model-pipeline/pipelines/create', data),
    getById: (id: number) => request.get<Pipeline>(`/model-pipeline/pipelines/${id}`),
    update: (id: number, data: Partial<Pipeline>) => request.put(`/model-pipeline/pipelines/${id}`, data),
    delete: (id: number) => request.delete(`/model-pipeline/pipelines/${id}`),
  },

  // Node operations
  node: {
    list: (pipelineId: number) => request.get<PipelineNode[]>(`/model-pipeline/nodes/list/${pipelineId}`),
    add: (data: Partial<PipelineNode>) => request.post<{ id: number }>('/model-pipeline/nodes/create', data),
    update: (id: number, data: Partial<PipelineNode>) => request.put(`/model-pipeline/nodes/${id}`, data),
    delete: (id: number) => request.delete(`/model-pipeline/nodes/${id}`),
  },

  // Edge operations
  edge: {
    add: (data: Partial<PipelineEdge>) => request.post<{ id: number }>('/model-pipeline/edges/create', data),
    delete: (id: number) => request.delete(`/model-pipeline/edges/${id}`),
  },

  // Execution operations
  execution: {
    execute: (pipelineId: number, inputData?: Record<string, any>) =>
      request.post<PipelineExecution>(`/model-pipeline/execute/${pipelineId}`, { inputData }),
    executions: (pipelineId: number) =>
      request.get<PipelineExecution[]>(`/model-pipeline/executions/${pipelineId}`),
    getById: (id: number) => request.get<PipelineExecution>(`/model-pipeline/execution/${id}`),
  },

  // Router operations
  router: {
    list: (pipelineId: number) => request.get<RouterRule[]>(`/model-pipeline/routers/${pipelineId}`),
    create: (data: Partial<RouterRule>) => request.post<{ id: number }>('/model-pipeline/routers/create', data),
    update: (id: number, data: Partial<RouterRule>) => request.put(`/model-pipeline/routers/${id}`, data),
    delete: (id: number) => request.delete(`/model-pipeline/routers/${id}`),
  },
};
