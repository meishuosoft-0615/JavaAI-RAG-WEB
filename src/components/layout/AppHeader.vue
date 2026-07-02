<script setup lang="ts">
import { Fold, Expand, SwitchButton } from '@element-plus/icons-vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const route = useRoute();
const authStore = useAuthStore();
const uiStore = useUiStore();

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
      <el-button text :icon="uiStore.sidebarCollapsed ? Expand : Fold" @click="uiStore.toggleSidebar" />
      <h1>{{ pageTitle }}</h1>
    </div>

    <el-dropdown trigger="click" @command="handleCommand">
      <button class="app-header__user" type="button">
        <span>{{ authStore.displayName }}</span>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item disabled>个人信息</el-dropdown-item>
          <el-dropdown-item :icon="SwitchButton" divided command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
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

.app-header__left {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;

  h1 {
    overflow: hidden;
    margin: 0;
    color: #172033;
    font-size: 16px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.app-header__user {
  border: 0;
  background: transparent;
  color: #3d4a5f;
  cursor: pointer;
  font-weight: 700;
}
</style>
