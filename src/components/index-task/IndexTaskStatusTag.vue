<script setup lang="ts">
import { computed } from 'vue';

import { indexTaskStatusMap } from '@/constants/index-task';
import type { IndexTaskStatus } from '@/types/index-task';

const props = defineProps<{
  status: IndexTaskStatus;
}>();

const statusMeta = computed(() => indexTaskStatusMap[props.status]);
</script>

<template>
  <el-tag :type="statusMeta.type">{{ statusMeta.text }}</el-tag>
</template>
