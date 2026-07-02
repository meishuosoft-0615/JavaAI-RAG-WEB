<script setup lang="ts">
import { computed } from 'vue';

import { documentStatusMap } from '@/constants/document';
import type { DocumentStatus } from '@/types/document';

const props = defineProps<{
  status: DocumentStatus;
}>();

const statusMeta = computed(() => documentStatusMap[props.status]);
</script>

<template>
  <el-tag :type="statusMeta.type">{{ statusMeta.text }}</el-tag>
</template>
