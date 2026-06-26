<script setup lang="ts">
import { DataBoard, Setting, Switch } from '@element-plus/icons-vue';

import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';

const authStore = useAuthStore();
const uiStore = useUiStore();
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
</script>

<template>
  <main class="setup-page">
    <section class="setup-panel">
      <div class="setup-panel__header">
        <div>
          <p class="setup-panel__eyebrow">Enterprise RAG</p>
          <h1>企业 RAG 智能知识库平台</h1>
          <p class="setup-panel__summary">
            登录、token 保存、当前用户拉取和路由守卫已接入。
          </p>
        </div>
        <div class="setup-panel__actions">
          <span>{{ authStore.displayName }}</span>
          <el-button type="primary" :icon="Switch" @click="uiStore.toggleSidebar">
            切换布局状态
          </el-button>
          <el-button @click="authStore.logout">退出</el-button>
        </div>
      </div>

      <el-divider />

      <el-row :gutter="16">
        <el-col :xs="24" :sm="12">
          <div class="status-block">
            <el-icon class="status-block__icon"><DataBoard /></el-icon>
            <div>
              <p class="status-block__label">API 网关</p>
              <p class="status-block__value">{{ apiBaseUrl }}</p>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12">
          <div class="status-block">
            <el-icon class="status-block__icon"><Setting /></el-icon>
            <div>
              <p class="status-block__label">Pinia 状态</p>
              <p class="status-block__value">
                侧边栏{{ uiStore.sidebarCollapsed ? '已折叠' : '已展开' }}
              </p>
            </div>
          </div>
        </el-col>
      </el-row>
    </section>
  </main>
</template>

<style scoped lang="scss">
.setup-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px;
}

.setup-panel {
  width: min(860px, 100%);
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  padding: 28px;
  background: #ffffff;
  box-shadow: 0 12px 32px rgb(20 38 72 / 8%);

  &__header {
    display: flex;
    gap: 20px;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    justify-content: flex-end;

    span {
      color: #63718a;
      font-weight: 700;
    }
  }

  &__eyebrow {
    margin: 0 0 10px;
    color: #1f6feb;
    font-size: 14px;
    font-weight: 700;
  }

  h1 {
    margin: 0;
    font-size: 30px;
    line-height: 1.3;
  }

  &__summary {
    margin: 14px 0 0;
    color: #63718a;
    line-height: 1.7;
  }
}

.status-block {
  display: flex;
  min-height: 96px;
  gap: 14px;
  align-items: center;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  padding: 18px;
  background: #f9fbff;

  &__icon {
    flex: 0 0 auto;
    color: #1f6feb;
    font-size: 28px;
  }

  &__label {
    margin: 0 0 8px;
    color: #63718a;
    font-size: 13px;
  }

  &__value {
    margin: 0;
    color: #172033;
    font-weight: 700;
    word-break: break-all;
  }
}

@media (max-width: 640px) {
  .setup-page {
    padding: 20px;
  }

  .setup-panel {
    padding: 20px;

    &__header {
      flex-direction: column;
    }

    h1 {
      font-size: 24px;
    }
  }
}
</style>
