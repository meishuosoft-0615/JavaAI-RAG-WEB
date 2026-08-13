<script setup lang="ts">
import type { Citation } from '@/types/chat';

defineProps<{
  citations: Citation[];
}>();

defineEmits<{
  (event: 'open', citation: Citation): void;
}>();
</script>

<template>
  <div class="citation-list">
    <button
      v-for="(citation, index) in citations"
      :key="citation.citationId"
      class="citation-card"
      type="button"
      @click="$emit('open', citation)"
    >
      <span class="citation-card__title">[{{ index + 1 }}] {{ citation.documentTitle }}</span>
      <span class="citation-card__meta">
        {{ citation.sectionTitle || '未命名章节' }}
        <template v-if="citation.pageNo"> · 第 {{ citation.pageNo }} 页</template>
      </span>
      <span class="citation-card__snippet">{{ citation.snippet }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.citation-list {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.citation-card {
  display: grid;
  gap: 5px;
  width: 100%;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  padding: 10px 12px;
  background: var(--ui-surface-muted);
  color: var(--ui-text);
  cursor: pointer;
  text-align: left;
}

.citation-card:hover {
  border-color: var(--ui-brand);
}

.citation-card__title {
  color: var(--ui-text);
  font-weight: 700;
}

.citation-card__meta {
  color: var(--ui-muted);
  font-size: 12px;
}

.citation-card__snippet {
  color: var(--ui-text);
  line-height: 1.6;
}
</style>
