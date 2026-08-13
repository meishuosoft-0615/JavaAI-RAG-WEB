<script setup lang="ts">
import { Fold, Expand, SwitchButton } from '@element-plus/icons-vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import ThemeSwitcher from './ThemeSwitcher.vue';

const route = useRoute();
const authStore = useAuthStore();
const uiStore = useUiStore();
const quickLinks = [
  { label: '工作台', path: '/home' },
  { label: '问一问', path: '/chat' },
  { label: '知识空间', path: '/admin/kb/spaces' },
  { label: '文档中心', path: '/admin/kb/documents' },
];

const pageTitle = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : '企业知识库平台'));

function handleCommand(command: string) {
  if (command === 'logout') {
    authStore.logout();
  }
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__left">
      <el-button v-if="!uiStore.isSmallBusiness" text :icon="uiStore.sidebarCollapsed ? Expand : Fold" @click="uiStore.toggleSidebar" />
      <div v-else class="app-header__brand-mark">K</div>
      <h1>{{ pageTitle }}</h1>
    </div>

    <div class="app-header__right">
      <ThemeSwitcher />
      <el-dropdown trigger="click" @command="handleCommand">
        <button class="app-header__user" type="button"><span>{{ authStore.displayName }}</span></button>
        <template #dropdown>
          <el-dropdown-menu><el-dropdown-item disabled>个人信息</el-dropdown-item><el-dropdown-item :icon="SwitchButton" divided command="logout">退出登录</el-dropdown-item></el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <nav v-if="uiStore.isSmallBusiness" class="app-header__quick-nav" aria-label="工作区导航">
      <router-link v-for="link in quickLinks" :key="link.path" :to="link.path">{{ link.label }}</router-link>
    </nav>

    <nav v-if="!uiStore.isSmallBusiness" class="app-header__mobile-nav" aria-label="移动端工作区导航">
      <router-link v-for="link in quickLinks" :key="link.path" :to="link.path">{{ link.label }}</router-link>
    </nav>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.app-header__right { order: 3; display: flex; align-items: center; gap: 12px; }

.app-header__left {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;

  h1 {
    overflow: hidden;
    margin: 0;
    color: var(--ui-text);
    font-size: 16px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.app-header__brand-mark { display: grid; width: 30px; height: 30px; place-items: center; border-radius: 10px 10px 4px 10px; background: var(--ui-gradient); color: #fff; font-size: 12px; font-weight: 800; }
.app-header__quick-nav { order: 2; display: flex; align-items: center; gap: 4px; margin-left: auto; }
.app-header__quick-nav a { border-radius: 8px; padding: 7px 9px; color: var(--ui-muted); font-size: 12px; }
.app-header__quick-nav a.router-link-active { background: color-mix(in srgb, var(--ui-brand) 12%, transparent); color: var(--ui-brand); font-weight: 700; }

.app-header__user {
  border: 0;
  background: transparent;
  color: var(--ui-text);
  cursor: pointer;
  font-weight: 700;
}

.app-header__mobile-nav { display: none; }

@media (max-width: 900px) {
  .app-header { min-height: 58px; flex-wrap: wrap; padding-block: 8px; }
  .app-header__left h1 { font-size: 14px; }
  .app-header__mobile-nav { order: 3; width: 100%; display: flex; gap: 5px; overflow-x: auto; border-top: 1px solid var(--ui-border); padding-top: 7px; }
  .app-header__mobile-nav a { flex: 0 0 auto; border-radius: 7px; padding: 6px 9px; color: var(--ui-muted); font-size: 10px; }
  .app-header__mobile-nav a.router-link-active { background: var(--ui-nav-active-bg); color: var(--ui-brand); font-weight: 700; }
}

@media (max-width: 600px) {
  .app-header__left h1 { display: none; }
  .app-header__quick-nav { order: 4; width: 100%; overflow-x: auto; margin: 0; border-top: 1px solid var(--ui-border); padding-top: 7px; }
  .app-header__right { margin-left: auto; gap: 5px; }
  .app-header__user span { display: none; }
  :deep(.theme-switcher__trigger span) { display: none; }
  :deep(.theme-switcher__trigger) { width: 36px; justify-content: center; padding: 0; }
}
</style>
