<script setup lang="ts">
import { ChatDotRound, UserFilled } from '@element-plus/icons-vue';
import type { ChatMessage, Citation } from '@/types/chat';
import CitationList from './CitationList.vue';

defineProps<{
  message: ChatMessage;
}>();

defineEmits<{
  (event: 'open-citation', citation: Citation): void;
  (event: 'feedback', payload: { messageId: string; feedbackType: 'LIKE' | 'DISLIKE' }): void;
  (event: 'retry', message: ChatMessage): void;
}>();
</script>

<template>
  <article class="chat-message" :class="`chat-message--${message.role.toLowerCase()}`">
    <div class="chat-message__avatar">
      <el-icon>
        <UserFilled v-if="message.role === 'USER'" />
        <ChatDotRound v-else />
      </el-icon>
    </div>

    <div class="chat-message__body">
      <p v-if="message.content" class="chat-message__content">{{ message.content }}</p>
      <el-text v-if="message.loading" type="info">生成中...</el-text>
      <el-alert v-if="message.error" :title="message.error" type="error" show-icon :closable="false" />
      <el-text v-if="message.stopped" type="warning">已停止生成</el-text>

      <CitationList
        v-if="message.citations.length > 0"
        :citations="message.citations"
        @open="$emit('open-citation', $event)"
      />

      <div v-if="message.role === 'ASSISTANT' && !message.loading" class="chat-message__actions">
        <el-button
          size="small"
          :type="message.feedbackType === 'LIKE' ? 'primary' : 'default'"
          @click="$emit('feedback', { messageId: message.id, feedbackType: 'LIKE' })"
        >
          点赞
        </el-button>
        <el-button
          size="small"
          :type="message.feedbackType === 'DISLIKE' ? 'danger' : 'default'"
          @click="$emit('feedback', { messageId: message.id, feedbackType: 'DISLIKE' })"
        >
          点踩
        </el-button>
        <el-button v-if="message.error" size="small" @click="$emit('retry', message)">重试</el-button>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.chat-message {
  display: flex;
  gap: 12px;
  padding: 18px 0;
}

.chat-message--user {
  justify-content: flex-end;

  .chat-message__avatar {
    order: 2;
    background: var(--ui-brand);
    color: #ffffff;
  }

  .chat-message__body {
    max-width: min(720px, 82%);
    background: var(--ui-surface-muted);
  }
}

.chat-message__avatar {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--ui-surface-muted);
  color: var(--ui-text);
}

.chat-message__body {
  max-width: min(820px, 88%);
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  padding: 12px 14px;
  background: var(--ui-surface);
}

.chat-message__content {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.75;
}

.chat-message__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
</style>
