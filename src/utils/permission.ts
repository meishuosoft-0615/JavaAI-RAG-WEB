import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';

export function hasPermission(permission?: string) {
  if (!permission) {
    return true;
  }

  const authStore = useAuthStore(pinia);
  return authStore.permissions.includes(permission);
}

export function hasAnyPermission(permissions: string[]) {
  if (permissions.length === 0) {
    return true;
  }

  const authStore = useAuthStore(pinia);
  return permissions.some((permission) => authStore.permissions.includes(permission));
}
