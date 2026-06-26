import { request } from './request';
import type { LoginPayload, LoginResult, UserInfo } from '@/types/auth';

export function login(payload: LoginPayload) {
  return request.post<LoginResult, LoginPayload>('/api/auth/login', payload);
}

export function getCurrentUser() {
  return request.get<UserInfo>('/api/auth/me');
}

export function logout() {
  return request.post<void>('/api/auth/logout');
}
