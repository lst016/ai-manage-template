import { request } from './request';

export interface PipelineNode {
  id?: number;
  pipelineId?: number;
  nodeType: 'SOURCE' | 'TRANSFORM' | 'TARGET';
  name: string;
  config?: string;
  positionX?: number;
  positionY?: number;
  orderIndex?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DataPipeline {
  id?: number;
  name: string;
  description?: string;
  status?: string;
  config?: string;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
  nodes?: PipelineNode[];
}

export interface PipelineExecuteResult {
  success: boolean;
  message?: string;
  pipelineId?: number;
  pipelineName?: string;
  nodeCount?: number;
  status?: string;
}

export const pipelineApi = {
  list: () => request.get<DataPipeline[]>('/pipeline/list'),
  get: (id: number) => request.get<DataPipeline>(`/pipeline/${id}`),
  create: (data: Partial<DataPipeline>) => request.post<{ id: number }>('/pipeline/create', data),
  update: (id: number, data: Partial<DataPipeline>) => request.put(`/pipeline/${id}`, data),
  delete: (id: number) => request.delete(`/pipeline/${id}`),
  execute: (id: number) => request.post<PipelineExecuteResult>(`/pipeline/${id}/execute`),
  getNodes: (id: number) => request.get<PipelineNode[]>(`/pipeline/${id}/nodes`),
  addNode: (id: number, data: Partial<PipelineNode>) => request.post<PipelineNode>(`/pipeline/${id}/node`, data),
  updateNode: (nodeId: number, data: Partial<PipelineNode>) => request.put(`/pipeline/node/${nodeId}`, data),
  deleteNode: (nodeId: number) => request.delete(`/pipeline/node/${nodeId}`),
};
