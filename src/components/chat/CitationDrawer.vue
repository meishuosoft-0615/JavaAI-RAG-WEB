<script setup lang="ts">
import type { Citation } from '@/types/chat';

defineProps<{
  modelValue: boolean;
  citation: Citation | null;
}>();

defineEmits<{
  (event: 'update:modelValue', value: boolean): void;
}>();
</script>

<template>
  <el-drawer
    :model-value="modelValue"
    title="引用来源"
    size="420px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <el-descriptions v-if="citation" :column="1" border>
      <el-descriptions-item label="文档">{{ citation.documentTitle }}</el-descriptions-item>
      <el-descriptions-item label="版本">
        v{{ citation.documentVersion || 1 }}
      </el-descriptions-item>
      <el-descriptions-item label="章节">{{ citation.sectionTitle || '未命名章节' }}</el-descriptions-item>
      <el-descriptions-item v-if="citation.pageNo" label="页码">
        第 {{ citation.pageNo }} 页
      </el-descriptions-item>
      <el-descriptions-item label="片段">
        <p class="citation-snippet">{{ citation.snippet }}</p>
      </el-descriptions-item>
    </el-descriptions>
  </el-drawer>
</template>

<style scoped lang="scss">
.citation-snippet {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.7;
}
</style>
