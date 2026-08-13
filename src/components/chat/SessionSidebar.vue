<script setup lang="ts">
import { ChatLineRound, Plus, Refresh } from '@element-plus/icons-vue';
import type { ChatSession } from '@/types/chat';

defineProps<{
  sessions: ChatSession[];
  activeSessionId: string;
  loading: boolean;
}>();

defineEmits<{
  (event: 'new-session'): void;
  (event: 'select-session', session: ChatSession): void;
  (event: 'refresh'): void;
}>();
</script>

<template>
  <aside class="session-sidebar">
    <div class="session-sidebar__header">
      <span>会话</span>
      <div>
        <el-button text :icon="Refresh" :loading="loading" @click="$emit('refresh')" />
        <el-button type="primary" :icon="Plus" circle @click="$emit('new-session')" />
      </div>
    </div>

    <el-empty v-if="!loading && sessions.length === 0" description="暂无会话" />

    <div class="session-sidebar__list">
      <button
        v-for="session in sessions"
        :key="session.id"
        class="session-item"
        :class="{ 'session-item--active': session.id === activeSessionId }"
        type="button"
        @click="$emit('select-session', session)"
      >
        <el-icon><ChatLineRound /></el-icon>
        <span>{{ session.title || '新会话' }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.session-sidebar {
  min-height: 0;
  border-right: 1px solid var(--ui-border);
  background: var(--ui-surface);
}

.session-sidebar__header {
  display: flex;
  height: 56px;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid var(--ui-border);
  color: var(--ui-text);
  font-weight: 700;
}

.session-sidebar__list {
  display: grid;
  gap: 6px;
  padding: 10px;
}

.session-item {
  display: flex;
  width: 100%;
  min-height: 40px;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 6px;
  padding: 0 10px;
  background: transparent;
  color: var(--ui-text);
  cursor: pointer;
  text-align: left;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.session-item--active,
.session-item:hover {
  background: var(--ui-surface-muted);
  color: var(--ui-brand);
}
</style>
