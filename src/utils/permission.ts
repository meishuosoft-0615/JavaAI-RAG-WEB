import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';

export function hasPermission(permission?: string) {
  if (!permission) {
    return true;
  }

  const authStore = useAuthStore(pinia);
  return authStore.permissions.includes(permission);
}
