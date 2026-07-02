import axios from 'axios';
import { ElMessage } from 'element-plus';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';

import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import type { ApiResponse } from '@/types/api';

type RequestClient = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T>;
  put<T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
};

const SUCCESS_CODES = ['0', '200'];

function isSuccessCode(code: number | string) {
  return SUCCESS_CODES.includes(String(code));
}

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
});

service.interceptors.request.use((config) => {
  const authStore = useAuthStore(pinia);

  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }

  return config;
});

service.interceptors.response.use(
  (response) => {
    if (response.config.responseType === 'blob') {
      return response.data;
    }

    const body = response.data as ApiResponse<unknown>;

    if (body?.code !== undefined && !isSuccessCode(body.code)) {
      ElMessage.error(body.message || body.msg || '请求失败');
      return Promise.reject(body);
    }

    return body?.code !== undefined ? body.data : body;
  },
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore(pinia).clearAuth();
      ElMessage.error('登录已过期，请重新登录');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      ElMessage.error('没有权限访问该资源');
    } else {
      ElMessage.error(error.message || '网络异常');
    }

    return Promise.reject(error);
  },
);

export const request = service as unknown as RequestClient;
