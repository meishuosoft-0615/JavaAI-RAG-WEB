import type { Router } from 'vue-router';

import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import { hasPermission } from '@/utils/permission';

export function setupRouterGuards(router: Router) {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore(pinia);
    const title = typeof to.meta.title === 'string' ? to.meta.title : '企业 RAG 智能知识库平台';
    document.title = `${title} - 企业 RAG 智能知识库平台`;

    if (to.meta.public) {
      return to.path === '/login' && authStore.isLoggedIn ? { path: '/home' } : true;
    }

    if (to.meta.requiresAuth && !authStore.isLoggedIn) {
      return {
        path: '/login',
        query: {
          redirect: to.fullPath,
        },
      };
    }

    if (to.meta.requiresAuth && to.meta.permission) {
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
    } else if (to.meta.requiresAuth && !authStore.userInfo) {
      void authStore.fetchCurrentUser().catch(() => undefined);
    }

    if (to.meta.permission && !hasPermission(to.meta.permission)) {
      return { path: '/403' };
    }

    return true;
  });
}
