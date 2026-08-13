<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  loading: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  (event: 'send', question: string): void;
  (event: 'stop'): void;
}>();

const question = ref('');
const canSend = computed(() => !props.disabled && !props.loading && question.value.trim().length > 0);

function handleSend() {
  if (!canSend.value) {
    return;
  }

  emit('send', question.value.trim());
  question.value = '';
}
</script>

<template>
  <footer class="chat-input">
    <el-input
      v-model="question"
      type="textarea"
      :rows="3"
      resize="none"
      :disabled="disabled || loading"
      :placeholder="disabled ? '请选择知识库后开始提问' : '请输入你的问题，Enter 发送，Shift + Enter 换行'"
      @keydown.enter.exact.prevent="handleSend"
    />
    <div class="chat-input__actions">
      <el-button v-if="loading" @click="$emit('stop')">停止生成</el-button>
      <el-button v-else type="primary" :disabled="!canSend" @click="handleSend">发送</el-button>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.chat-input {
  display: grid;
  gap: 10px;
  padding: 16px 22px 18px;
  border-top: 1px solid var(--ui-border);
  background: var(--ui-surface);
}

.chat-input__actions {
  display: flex;
  justify-content: flex-end;
}
</style>
