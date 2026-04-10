import { request } from './request';

// ==================== Knowledge Base ====================
export interface KnowledgeBase {
  id?: number;
  name: string;
  description?: string;
  embeddingModel?: string;
  vectorDimension?: number;
  documentCount?: number;
  totalTokens?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ==================== Knowledge Document ====================
export interface KnowledgeDocument {
  id?: number;
  knowledgeBaseId: number;
  title: string;
  content?: string;
  contentHash?: string;
  vectorIds?: string;
  metadata?: string;
  status?: string;
  tokenCount?: number;
  createdAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface KnowledgeSearchResult {
  documentId: number;
  title: string;
  content: string;
  score: number;
}

// ==================== RAG Knowledge API ====================
export const ragKnowledgeApi = {
  // Knowledge Base
  listKb: () => request.get<KnowledgeBase[]>('/rag-knowledge/kb/list'),
  getKb: (id: number) => request.get<KnowledgeBase>(`/rag-knowledge/kb/${id}`),
  createKb: (data: Partial<KnowledgeBase>) => request.post<{ id: number }>('/rag-knowledge/kb/create', data),
  updateKb: (id: number, data: Partial<KnowledgeBase>) => request.put(`/rag-knowledge/kb/${id}`, data),
  deleteKb: (id: number) => request.delete(`/rag-knowledge/kb/${id}`),

  // Document
  listDocs: (kbId: number) => request.get<KnowledgeDocument[]>(`/rag-knowledge/document/list?kbId=${kbId}`),
  createDoc: (data: Partial<KnowledgeDocument>) => request.post<{ id: number }>('/rag-knowledge/doc/create', data),
  updateDoc: (id: number, data: Partial<KnowledgeDocument>) => request.put(`/rag-knowledge/doc/${id}`, data),
  deleteDoc: (id: number) => request.delete(`/rag-knowledge/doc/${id}`),

  // Search
  search: (kbId: number, q: string, limit: number = 5) =>
    request.get<KnowledgeSearchResult[]>(`/rag-knowledge/search?kbId=${kbId}&q=${encodeURIComponent(q)}&limit=${limit}`),
};
