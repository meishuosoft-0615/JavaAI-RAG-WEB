import { request } from './request';
import type { LoginData, LoginPayload, LoginResponse, LoginResult, UserInfo } from '@/types/auth';

function unwrapLoginResponse(response: LoginResponse | string): LoginData | string {
  if (typeof response === 'string') {
    return response;
  }

  if ('data' in response && response.data) {
    return response.data;
  }

  return response;
}

function getLoginToken(response: LoginData | string) {
  if (typeof response === 'string') {
    return response.trim();
  }

  return (
    response.token ||
    response.accessToken ||
    response.access_token ||
    response.tokenValue ||
    response.token_value ||
    ''
  ).trim();
}

function normalizeLoginResult(response: LoginResponse | string): LoginResult {
  const loginData = unwrapLoginResponse(response);
  const token = getLoginToken(loginData);
  if (!token) {
    throw new Error('登录成功但响应中缺少 token');
  }

  if (typeof loginData === 'string') {
    return { token };
  }

  return {
    token,
    userInfo: loginData.userInfo || loginData.user || loginData.user_info,
  };
}

export async function login(payload: LoginPayload) {
  const response = await request.post<LoginResponse | string, LoginPayload>('/api/auth/login', payload);
  return normalizeLoginResult(response);
}

export function getCurrentUser() {
  return request.get<UserInfo>('/api/auth/me');
}

export function logout() {
  return request.post<void>('/api/auth/logout');
}
