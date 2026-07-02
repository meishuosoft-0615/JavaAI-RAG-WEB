<script setup lang="ts">
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import { useUiStore } from '@/stores/ui';

const uiStore = useUiStore();
</script>

<template>
  <el-container class="app-layout">
    <el-aside class="app-layout__aside" :width="uiStore.sidebarCollapsed ? '72px' : '232px'">
      <AppSidebar />
    </el-aside>

    <el-container class="app-layout__body">
      <el-header class="app-layout__header">
        <AppHeader />
      </el-header>

      <el-main class="app-layout__main">
        <AppBreadcrumb />
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped lang="scss">
.app-layout {
  min-height: 100vh;
  background: #f4f7fb;
}

.app-layout__aside {
  overflow: hidden;
  background: #172033;
  transition: width 0.2s ease;
}

.app-layout__body {
  min-width: 0;
}

.app-layout__header {
  height: 56px;
  padding: 0 20px;
  background: #ffffff;
  border-bottom: 1px solid #d9e2ef;
}

.app-layout__main {
  min-width: 0;
  padding: 20px;
}

@media (max-width: 760px) {
  .app-layout__aside {
    display: none;
  }

  .app-layout__main {
    padding: 14px;
  }
}
</style>
