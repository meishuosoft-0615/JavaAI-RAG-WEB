<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import { useUiStore } from '@/stores/ui';

const uiStore = useUiStore();
const route = useRoute();
const immersivePage = computed(() => route.name === 'Home' || route.name === 'ChatWorkbench');
</script>

<template>
  <el-container class="app-layout" :class="`app-layout--${uiStore.themeVariant}`">
    <el-aside v-if="!uiStore.isSmallBusiness" class="app-layout__aside" :width="uiStore.sidebarCollapsed ? '72px' : '232px'">
      <AppSidebar />
    </el-aside>

    <el-container class="app-layout__body">
      <el-header class="app-layout__header">
        <AppHeader />
      </el-header>

      <el-main class="app-layout__main" :class="{ 'app-layout__main--immersive': immersivePage }">
        <AppBreadcrumb v-if="!immersivePage" />
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped lang="scss">
.app-layout {
  min-height: 100vh;
  background: var(--ui-bg);
}

.app-layout__aside {
  overflow: hidden;
  background: var(--ui-nav);
  transition: width 0.2s ease;
}

.app-layout__body {
  min-width: 0;
}

.app-layout__header {
  height: 56px;
  padding: 0 20px;
  background: var(--ui-surface);
  border-bottom: 1px solid var(--ui-border);
}

.app-layout__main {
  min-width: 0;
  padding: 18px 20px 28px;
}

.app-layout--small { display: block; }
.app-layout--small .app-layout__body { display: block; }
.app-layout--small .app-layout__header { height: 62px; }
.app-layout__main--immersive { padding: 0; }

@media (max-width: 900px) {
  .app-layout__aside {
    display: none;
  }

  .app-layout__header {
    height: auto;
    min-height: 58px;
    padding: 0 14px;
  }

  .app-layout--small .app-layout__header { height: auto; }

  .app-layout__main {
    padding: 14px;
  }

  .app-layout__main--immersive { padding: 0; }
}
</style>
