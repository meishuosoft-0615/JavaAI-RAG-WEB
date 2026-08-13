<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { login } from '@/api/auth';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import EnterpriseLogin from '@/views/login/themes/EnterpriseLogin.vue';
import GrowthLogin from '@/views/login/themes/GrowthLogin.vue';
import SmallBusinessLogin from '@/views/login/themes/SmallBusinessLogin.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const uiStore = useUiStore();
const submitting = ref(false);
const DEFAULT_TENANT_CODE = 'demo';

const themeComponent = computed(() => ({
  small: SmallBusinessLogin,
  growth: GrowthLogin,
  enterprise: EnterpriseLogin,
})[uiStore.themeVariant]);

function getRedirectPath() {
  const redirect = route.query.redirect;
  if (typeof redirect !== 'string' || !redirect.startsWith('/') || redirect.startsWith('/login')) return '/home';
  return redirect;
}

async function handleSubmit(credentials: { username: string; password: string }) {
  submitting.value = true;
  try {
    const result = await login({ tenantCode: DEFAULT_TENANT_CODE, ...credentials });
    authStore.setToken(result.token);
    if (result.userInfo) authStore.setUserInfo(result.userInfo);
    else void authStore.fetchCurrentUser().catch(() => undefined);
    ElMessage.success('登录成功');
    await router.replace(getRedirectPath());
  } catch (error) {
    if (error instanceof Error) ElMessage.error(error.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Transition name="theme-view" mode="out-in">
    <component :is="themeComponent" :key="uiStore.themeVariant" :submitting="submitting" @submit="handleSubmit" />
  </Transition>
</template>

<style scoped lang="scss">
.theme-view-enter-active,
.theme-view-leave-active { transition: opacity .18s ease, transform .18s ease; }
.theme-view-enter-from { opacity: 0; transform: translateY(5px); }
.theme-view-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
