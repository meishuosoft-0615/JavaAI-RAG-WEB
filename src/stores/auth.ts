import { defineStore } from 'pinia';

import { getCurrentUser } from '@/api/auth';
import type { UserInfo } from '@/types/auth';
import { getToken, removeToken, setToken } from '@/utils/storage';

let currentUserRequest: Promise<UserInfo> | null = null;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getToken(),
    userInfo: null as UserInfo | null,
    userLoading: false,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    permissions: (state) => state.userInfo?.permissions || [],
    displayName: (state) => state.userInfo?.realName || state.userInfo?.username || '未登录用户',
  },
  actions: {
    setToken(token: string) {
      this.token = token;
      setToken(token);
    },
    setUserInfo(userInfo: UserInfo | null) {
      this.userInfo = userInfo;
    },
    async fetchCurrentUser() {
      if (!this.token || this.userInfo) {
        return this.userInfo;
      }

      if (currentUserRequest) {
        return currentUserRequest;
      }

      this.userLoading = true;
      currentUserRequest = getCurrentUser()
        .then((userInfo) => {
          this.userInfo = userInfo;
          return userInfo;
        })
        .finally(() => {
          this.userLoading = false;
          currentUserRequest = null;
        });

      return currentUserRequest;
    },
    clearAuth() {
      this.token = '';
      this.userInfo = null;
      currentUserRequest = null;
      removeToken();
    },
    logout() {
      this.clearAuth();
      window.location.href = '/login';
    },
  },
});
