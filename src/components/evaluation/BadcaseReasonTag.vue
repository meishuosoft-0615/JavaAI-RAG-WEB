<script setup lang="ts">
import { computed } from 'vue';

import { badcaseReasonMap } from '@/constants/evaluation';
import type { BadcaseReason } from '@/types/evaluation';

const props = defineProps<{
  reason?: BadcaseReason;
}>();

const reasonMeta = computed(() => (props.reason ? badcaseReasonMap[props.reason] : null));
</script>

<template>
  <el-tag v-if="reasonMeta" :type="reasonMeta.type">{{ reasonMeta.text }}</el-tag>
  <el-tag v-else type="info">未标注</el-tag>
</template>
