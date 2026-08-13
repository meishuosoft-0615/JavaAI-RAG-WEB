<script setup lang="ts">
import { computed } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import EnterpriseHome from '@/views/home/themes/EnterpriseHome.vue';
import GrowthHome from '@/views/home/themes/GrowthHome.vue';
import SmallBusinessHome from '@/views/home/themes/SmallBusinessHome.vue';

const authStore = useAuthStore();
const uiStore = useUiStore();
const displayName = computed(() => authStore.displayName === '未登录用户' ? '朋友' : authStore.displayName);
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
const themeComponent = computed(() => ({ small: SmallBusinessHome, growth: GrowthHome, enterprise: EnterpriseHome })[uiStore.themeVariant]);
const themeProps = computed(() => uiStore.themeVariant === 'enterprise' ? { apiBaseUrl } : { displayName: displayName.value });
</script>

<template>
  <Transition name="home-theme" mode="out-in">
    <component :is="themeComponent" :key="uiStore.themeVariant" v-bind="themeProps" />
  </Transition>
</template>

<style scoped>
.home-theme-enter-active, .home-theme-leave-active { transition: opacity .16s ease, transform .16s ease; }
.home-theme-enter-from { opacity: 0; transform: translateY(5px); }.home-theme-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
