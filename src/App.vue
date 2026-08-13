<script setup lang="ts">
import { computed, watchEffect } from 'vue';

import { useUiStore } from '@/stores/ui';

const uiStore = useUiStore();
const rootClass = computed(() => `app-root theme-${uiStore.themeVariant}`);

watchEffect(() => {
  document.documentElement.dataset.uiTheme = uiStore.themeVariant;
});
</script>

<template>
  <div :class="rootClass" :data-ui-theme="uiStore.themeVariant">
    <RouterView />
  </div>
</template>
