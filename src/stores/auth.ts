import { defineStore } from 'pinia';

import { getCurrentUser } from '@/api/auth';
import type { UserInfo } from '@/types/auth';
import { getToken, removeToken, setToken } from '@/utils/storage';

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
      if (!this.token || this.userInfo || this.userLoading) {
        return this.userInfo;
      }

      this.userLoading = true;
      try {
        const userInfo = await getCurrentUser();
        this.userInfo = userInfo;
        return userInfo;
      } finally {
        this.userLoading = false;
      }
    },
    clearAuth() {
      this.token = '';
      this.userInfo = null;
      removeToken();
    },
    logout() {
      this.clearAuth();
      window.location.href = '/login';
    },
  },
});
