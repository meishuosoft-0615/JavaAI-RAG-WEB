<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { appMenus, filterMenusByPermission } from '@/router/menu';
import { useUiStore } from '@/stores/ui';

const route = useRoute();
const uiStore = useUiStore();
const brandName = computed(() => {
  if (uiStore.themeVariant === 'enterprise') return 'NEXUS KNOWLEDGE';
  if (uiStore.themeVariant === 'growth') return 'Knowledge Flow';
  return 'Knowy 知小助';
});
const brandMark = computed(() => uiStore.themeVariant === 'enterprise' ? 'NX' : uiStore.themeVariant === 'growth' ? 'KF' : '知');
const brandKicker = computed(() => uiStore.themeVariant === 'enterprise' ? 'ENTERPRISE CONTROL' : 'TEAM KNOWLEDGE');

const visibleMenus = computed(() => filterMenusByPermission(appMenus));
const activePath = computed(() => {
  const matchedMenu = visibleMenus.value.find((menu) => route.path === menu.path || route.path.startsWith(`${menu.path}/`));
  return matchedMenu?.path || route.path;
});
</script>

<template>
  <aside class="app-sidebar" :class="[`app-sidebar--${uiStore.themeVariant}`, { 'app-sidebar--collapsed': uiStore.sidebarCollapsed }]">
    <div class="app-sidebar__logo">
      <span class="app-sidebar__logo-mark">{{ brandMark }}</span>
      <span v-if="!uiStore.sidebarCollapsed" class="app-sidebar__logo-copy"><strong class="app-sidebar__logo-text">{{ brandName }}</strong><small>{{ brandKicker }}</small></span>
    </div>

    <el-menu
      :collapse="uiStore.sidebarCollapsed"
      :default-active="activePath"
      background-color="transparent"
      text-color="var(--ui-nav-text)"
      active-text-color="var(--ui-nav-active)"
      router
    >
      <el-menu-item v-for="menu in visibleMenus" :key="menu.path" :index="menu.path">
        <el-icon><component :is="menu.icon" /></el-icon>
        <template #title>{{ menu.title }}</template>
      </el-menu-item>
    </el-menu>

    <footer v-if="!uiStore.sidebarCollapsed" class="app-sidebar__footer">
      <span><i></i>{{ uiStore.themeVariant === 'enterprise' ? '策略引擎已生效' : '团队知识服务正常' }}</span>
      <small>{{ uiStore.themeVariant === 'enterprise' ? 'POLICY ENFORCED' : '12 MEMBERS ONLINE' }}</small>
    </footer>
  </aside>
</template>

<style scoped lang="scss">
.app-sidebar {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ui-nav);
}

.app-sidebar__logo {
  display: flex;
  height: 56px;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  color: var(--ui-nav-active);
  font-weight: 700;
}

.app-sidebar__logo-mark {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: var(--ui-gradient);
}

.app-sidebar__logo-copy,
.app-sidebar__logo-text {
  display: block;
  overflow: hidden;
  white-space: nowrap;
}
.app-sidebar__logo-copy small { display: block; margin-top: 3px; color: var(--ui-nav-text); font-size: 7px; font-weight: 600; letter-spacing: .13em; }

.app-sidebar :deep(.el-menu) {
  border-right: 0;
}

.app-sidebar :deep(.el-menu-item.is-active) {
  background: var(--ui-nav-active-bg);
}

.app-sidebar :deep(.el-menu) { background: transparent; }

.app-sidebar__footer { margin: auto 14px 16px; border: 1px solid color-mix(in srgb, var(--ui-nav-text) 22%, transparent); border-radius: 9px; padding: 10px; color: var(--ui-nav-text); }
.app-sidebar__footer span { display: flex; align-items: center; gap: 7px; font-size: 9px; }.app-sidebar__footer i { width: 6px; height: 6px; border-radius: 50%; background: var(--ui-success); }.app-sidebar__footer small { display: block; margin-top: 5px; padding-left: 13px; font-size: 7px; letter-spacing: .08em; }
.app-sidebar--enterprise { border-right: 1px solid #1d354d; }.app-sidebar--enterprise .app-sidebar__logo { border-bottom: 1px solid #1d354d; }.app-sidebar--enterprise .app-sidebar__logo-mark { border: 1px solid #285976; border-radius: 3px; background: #0b2b40; color: #40c9ff; font: 9px monospace; }.app-sidebar--enterprise :deep(.el-menu-item) { height: 42px; border-left: 2px solid transparent; font-size: 11px; }.app-sidebar--enterprise :deep(.el-menu-item.is-active) { border-left-color: #40c9ff; }
.app-sidebar--growth .app-sidebar__logo-mark { background: linear-gradient(145deg,#315bea,#38c68a); font-size: 9px; }.app-sidebar--growth :deep(.el-menu-item) { margin: 3px 9px; border-radius: 9px; font-size: 12px; }
</style>
