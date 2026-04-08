import request from './request';
import { Workflow } from './workflow';

export interface WorkflowTemplate {
  id?: number;
  name: string;
  description?: string;
  definition?: string; // JSON string of workflow nodes/edges
  category?: string;
  builtin?: boolean;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const workflowTemplateApi = {
  list: () => request.get<WorkflowTemplate[]>('/workflow-template/list'),
  get: (id: number) => request.get<WorkflowTemplate>(`/workflow-template/${id}`),
  create: (data: Partial<WorkflowTemplate>) => request.post<WorkflowTemplate>('/workflow-template/create', data),
  update: (id: number, data: Partial<WorkflowTemplate>) => request.put<WorkflowTemplate>(`/workflow-template/${id}`, data),
  delete: (id: number) => request.delete(`/workflow-template/${id}`),
  createFromTemplate: (templateId: number, name: string) =>
    request.post<Workflow>('/workflow/create', {
      name,
      definition: null, // will be filled from template
    }),
};
