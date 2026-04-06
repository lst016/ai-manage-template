import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8081';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Add convenience methods
api.get = function <T = any>(url: string, config?: any) {
  return api.request<T>({ ...config, method: 'GET', url });
};

api.post = function <T = any>(url: string, data?: any, config?: any) {
  return api.request<T>({ ...config, method: 'POST', url, data });
};

api.put = function <T = any>(url: string, data?: any, config?: any) {
  return api.request<T>({ ...config, method: 'PUT', url, data });
};

api.delete = function <T = any>(url: string, config?: any) {
  return api.request<T>({ ...config, method: 'DELETE', url });
};

export default api;
