<script setup lang="ts">
import { Brush, Check } from '@element-plus/icons-vue';

import { themeOptions, useUiStore } from '@/stores/ui';

const uiStore = useUiStore();

function selectTheme(value: string) {
  if (value === 'small' || value === 'growth' || value === 'enterprise') {
    uiStore.setTheme(value);
  }
}
</script>

<template>
  <el-dropdown class="theme-switcher" trigger="click" @command="selectTheme">
    <button class="theme-switcher__trigger" type="button" :aria-label="`切换设计方案，当前为${uiStore.themeOption.shortLabel}`">
      <el-icon><Brush /></el-icon>
      <span>{{ uiStore.themeOption.shortLabel }}</span>
    </button>
    <template #dropdown>
      <el-dropdown-menu class="theme-switcher__menu">
        <el-dropdown-item v-for="option in themeOptions" :key="option.value" :command="option.value">
          <span class="theme-switcher__option">
            <span>
              <strong>{{ option.label }}</strong>
              <small>{{ option.description }}</small>
            </span>
            <el-icon v-if="uiStore.themeVariant === option.value"><Check /></el-icon>
          </span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style scoped lang="scss">
.theme-switcher__trigger {
  display: inline-flex;
  min-height: 34px;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--ui-border);
  border-radius: 10px;
  padding: 0 10px;
  background: var(--ui-surface);
  color: var(--ui-text);
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: var(--ui-brand);
    color: var(--ui-brand);
    transform: translateY(-1px);
  }
}

.theme-switcher__option {
  display: flex;
  width: min(250px, calc(100vw - 36px));
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  strong,
  small {
    display: block;
  }

  strong {
    color: var(--ui-text);
    font-size: 12px;
  }

  small {
    margin-top: 3px;
    color: var(--ui-muted);
    font-size: 11px;
  }
}
</style>
