<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { appMenus, filterMenusByPermission } from '@/router/menu';
import { useUiStore } from '@/stores/ui';

const route = useRoute();
const uiStore = useUiStore();

const visibleMenus = computed(() => filterMenusByPermission(appMenus));
const activePath = computed(() => {
  const matchedMenu = visibleMenus.value.find((menu) => route.path === menu.path || route.path.startsWith(`${menu.path}/`));
  return matchedMenu?.path || route.path;
});
</script>

<template>
  <aside class="app-sidebar" :class="{ 'app-sidebar--collapsed': uiStore.sidebarCollapsed }">
    <div class="app-sidebar__logo">
      <span class="app-sidebar__logo-mark">R</span>
      <span v-if="!uiStore.sidebarCollapsed" class="app-sidebar__logo-text">RAG 知识库</span>
    </div>

    <el-menu
      :collapse="uiStore.sidebarCollapsed"
      :default-active="activePath"
      background-color="#172033"
      text-color="#c8d3e4"
      active-text-color="#ffffff"
      router
    >
      <el-menu-item v-for="menu in visibleMenus" :key="menu.path" :index="menu.path">
        <el-icon><component :is="menu.icon" /></el-icon>
        <template #title>{{ menu.title }}</template>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<style scoped lang="scss">
.app-sidebar {
  height: 100vh;
}

.app-sidebar__logo {
  display: flex;
  height: 56px;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  color: #ffffff;
  font-weight: 700;
}

.app-sidebar__logo-mark {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: #1f6feb;
}

.app-sidebar__logo-text {
  overflow: hidden;
  white-space: nowrap;
}

.app-sidebar :deep(.el-menu) {
  border-right: 0;
}

.app-sidebar :deep(.el-menu-item.is-active) {
  background: rgb(31 111 235 / 22%);
}
</style>
