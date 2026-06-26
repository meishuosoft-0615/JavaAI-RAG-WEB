import type { Router } from 'vue-router';

import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import { hasPermission } from '@/utils/permission';

export function setupRouterGuards(router: Router) {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore(pinia);
    const title = typeof to.meta.title === 'string' ? to.meta.title : '企业 RAG 智能知识库平台';
    document.title = `${title} - 企业 RAG 智能知识库平台`;

    if (to.path === '/login') {
      return authStore.isLoggedIn ? { path: '/' } : true;
    }

    if (to.meta.requiresAuth && !authStore.isLoggedIn) {
      return {
        path: '/login',
        query: {
          redirect: to.fullPath,
        },
      };
    }

    if (to.meta.requiresAuth) {
      try {
        await authStore.fetchCurrentUser();
      } catch {
        authStore.clearAuth();
        return {
          path: '/login',
          query: {
            redirect: to.fullPath,
          },
        };
      }
    }

    if (!hasPermission(to.meta.permission)) {
      return { path: '/' };
    }

    return true;
  });
}
