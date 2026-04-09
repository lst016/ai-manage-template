import request from './request';

export interface SsoProvider {
  id?: number;
  providerType: string;
  clientId?: string;
  authorizationUrl?: string;
  tokenUrl?: string;
  userinfoUrl?: string;
  enabled: boolean;
  displayName?: string;
  iconUrl?: string;
  scope?: string;
  sortOrder?: number;
  createdAt?: string;
}

export const ssoAuthApi = {
  list: () => request.get<SsoProvider[]>('/sso/providers'),
  listAll: () => request.get<SsoProvider[]>('/sso/providers/all'),
  get: (id: number) => request.get<SsoProvider>(`/sso/provider/${id}`),
  create: (data: Partial<SsoProvider>) => request.post<SsoProvider>('/sso/provider', data),
  update: (id: number, data: Partial<SsoProvider>) => request.put<SsoProvider>(`/sso/provider/${id}`, data),
  remove: (id: number) => request.delete<{ success: boolean }>(`/sso/provider/${id}`),
  getAuthUrl: (providerId: number, redirectUri: string) =>
    request.get<{ authUrl: string }>(`/sso/authorize/${providerId}?redirectUri=${encodeURIComponent(redirectUri)}`),
};
