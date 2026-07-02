<script setup lang="ts">
import type { ChatMessage, Citation } from '@/types/chat';
import ChatMessageItem from './ChatMessageItem.vue';

defineProps<{
  messages: ChatMessage[];
}>();

defineEmits<{
  (event: 'open-citation', citation: Citation): void;
  (event: 'feedback', payload: { messageId: string; feedbackType: 'LIKE' | 'DISLIKE' }): void;
  (event: 'retry', message: ChatMessage): void;
}>();
</script>

<template>
  <section class="chat-message-list">
    <el-empty v-if="messages.length === 0" description="选择知识库后开始提问" />
    <ChatMessageItem
      v-for="message in messages"
      :key="message.id"
      :message="message"
      @open-citation="$emit('open-citation', $event)"
      @feedback="$emit('feedback', $event)"
      @retry="$emit('retry', $event)"
    />
  </section>
</template>

<style scoped lang="scss">
.chat-message-list {
  min-height: 0;
  overflow: auto;
  padding: 8px 22px;
}
</style>
