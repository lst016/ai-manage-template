import { request } from './request';

// ==================== Knowledge Graph Types ====================
export interface KgGraph {
  id?: number;
  name: string;
  description?: string;
  nodeCount?: number;
  edgeCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface KgEntity {
  id?: number;
  graphId: number;
  name: string;
  entityType: string;
  properties?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface KgRelation {
  id?: number;
  graphId: number;
  sourceEntityId: number;
  targetEntityId: number;
  relationType: string;
  properties?: Record<string, any>;
  createdAt?: string;
}

export interface KgQueryResult {
  nodes: KgEntity[];
  edges: KgRelation[];
}

export interface KgPathQuery {
  sourceEntityId: number;
  targetEntityId: number;
  maxDepth?: number;
}

export interface KgStats {
  totalGraphs: number;
  totalNodes: number;
  totalEdges: number;
  entityTypes: Record<string, number>;
  relationTypes: Record<string, number>;
}

// ==================== Knowledge Graph API ====================
export const knowledgeGraphApi = {
  // Graph operations
  kgGraph: {
    list: () => request.get<KgGraph[]>('/knowledge-graph/graphs/list'),
    create: (data: Partial<KgGraph>) => request.post<{ id: number }>('/knowledge-graph/graphs/create', data),
    getById: (id: number) => request.get<KgGraph>(`/knowledge-graph/graphs/${id}`),
    update: (id: number, data: Partial<KgGraph>) => request.put(`/knowledge-graph/graphs/${id}`, data),
    delete: (id: number) => request.delete(`/knowledge-graph/graphs/${id}`),
  },

  // Entity operations
  kgEntity: {
    list: (graphId: number) => request.get<KgEntity[]>(`/knowledge-graph/entities/list/${graphId}`),
    add: (data: Partial<KgEntity>) => request.post<{ id: number }>('/knowledge-graph/entities/create', data),
    update: (id: number, data: Partial<KgEntity>) => request.put(`/knowledge-graph/entities/${id}`, data),
    delete: (id: number) => request.delete(`/knowledge-graph/entities/${id}`),
  },

  // Relation operations
  kgRelation: {
    list: (graphId: number) => request.get<KgRelation[]>(`/knowledge-graph/relations/list/${graphId}`),
    add: (data: Partial<KgRelation>) => request.post<{ id: number }>('/knowledge-graph/relations/create', data),
    update: (id: number, data: Partial<KgRelation>) => request.put(`/knowledge-graph/relations/${id}`, data),
    delete: (id: number) => request.delete(`/knowledge-graph/relations/${id}`),
  },

  // Query operations
  kgQuery: {
    query: (graphId: number, cypher: string) =>
      request.post<KgQueryResult>(`/knowledge-graph/query/${graphId}`, { cypher }),
    path: (graphId: number, params: KgPathQuery) =>
      request.post<KgQueryResult>(`/knowledge-graph/path/${graphId}`, params),
    stats: (graphId: number) => request.get<KgStats>(`/knowledge-graph/stats/${graphId}`),
  },
};
