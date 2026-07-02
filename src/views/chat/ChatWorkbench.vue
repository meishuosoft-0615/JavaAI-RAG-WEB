<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { askQuestion, feedbackAnswer, listChatSessions } from '@/api/chat';
import { listAvailableSpaces } from '@/api/kb';
import ChatInput from '@/components/chat/ChatInput.vue';
import ChatMessageList from '@/components/chat/ChatMessageList.vue';
import CitationDrawer from '@/components/chat/CitationDrawer.vue';
import SessionSidebar from '@/components/chat/SessionSidebar.vue';
import { useAuthStore } from '@/stores/auth';
import { useChatStore } from '@/stores/chat';
import type { ChatMessage, ChatSession, Citation } from '@/types/chat';
import type { KnowledgeSpace } from '@/types/kb';
import { createChatEventSource } from '@/utils/sse';

const authStore = useAuthStore();
const chatStore = useChatStore();

const spaces = ref<KnowledgeSpace[]>([]);
const spacesLoading = ref(false);
const sessionsLoading = ref(false);
const citationVisible = ref(false);
const currentCitation = ref<Citation | null>(null);
const messageListRef = ref<HTMLElement>();
let currentEventSource: EventSource | null = null;

const hasSpaces = computed(() => spaces.value.length > 0);

function createEmptyAssistantMessage(id = crypto.randomUUID()): ChatMessage {
  return {
    id,
    role: 'ASSISTANT',
    content: '',
    citations: [],
    loading: true,
    error: '',
    stopped: false,
    createdAt: new Date().toISOString(),
  };
}

function createUserMessage(question: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role: 'USER',
    content: question,
    citations: [],
    loading: false,
    error: '',
    stopped: false,
    createdAt: new Date().toISOString(),
  };
}

async function scrollToBottom() {
  await nextTick();
  const el = messageListRef.value;
  if (el) {
    el.scrollTop = el.scrollHeight;
  }
}

async function fetchSpaces() {
  spacesLoading.value = true;
  try {
    spaces.value = await listAvailableSpaces();
    if (!chatStore.currentSpaceId && spaces.value.length > 0) {
      chatStore.setCurrentSpace(spaces.value[0].id);
    }
  } finally {
    spacesLoading.value = false;
  }
}

async function fetchSessions() {
  if (!chatStore.currentSpaceId) {
    chatStore.setSessions([]);
    return;
  }

  sessionsLoading.value = true;
  try {
    chatStore.setSessions(await listChatSessions(chatStore.currentSpaceId));
  } finally {
    sessionsLoading.value = false;
  }
}

function handleSpaceChange(spaceId: string) {
  stopGenerate();
  chatStore.setCurrentSpace(spaceId);
  void fetchSessions();
}

function handleNewSession() {
  stopGenerate();
  chatStore.resetCurrentChat();
}

function handleSelectSession(session: ChatSession) {
  stopGenerate();
  chatStore.setCurrentSession(session.id);
  chatStore.messages = [];
}

async function sendQuestion(question: string) {
  if (!chatStore.currentSpaceId || chatStore.generating) {
    return;
  }

  if (import.meta.env.VITE_USE_CHAT_SSE === 'true') {
    sendQuestionStream(question);
    return;
  }

  const assistantMessage = createEmptyAssistantMessage();
  chatStore.appendMessage(createUserMessage(question));
  chatStore.appendMessage(assistantMessage);
  chatStore.generating = true;
  void scrollToBottom();

  try {
    const result = await askQuestion({
      spaceId: chatStore.currentSpaceId,
      sessionId: chatStore.currentSessionId,
      question,
    });

    chatStore.currentSessionId = result.sessionId;
    chatStore.updateMessage(assistantMessage.id, {
      id: result.messageId || assistantMessage.id,
      content: result.answer,
      citations: result.citations || [],
      loading: false,
    });
    void fetchSessions();
  } catch (error: any) {
    chatStore.updateMessage(assistantMessage.id, {
      loading: false,
      error: error?.message || '回答生成失败，请重试',
    });
  } finally {
    chatStore.generating = false;
    void scrollToBottom();
  }
}

function sendQuestionStream(question: string) {
  const assistantMessage = createEmptyAssistantMessage();
  chatStore.appendMessage(createUserMessage(question));
  chatStore.appendMessage(assistantMessage);
  chatStore.generating = true;
  void scrollToBottom();

  currentEventSource = createChatEventSource({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    spaceId: chatStore.currentSpaceId,
    sessionId: chatStore.currentSessionId,
    question,
    token: authStore.token,
  });

  currentEventSource.addEventListener('metadata', (event) => {
    const data = JSON.parse(event.data);
    if (data.sessionId) {
      chatStore.currentSessionId = data.sessionId;
    }
    if (data.messageId) {
      chatStore.updateMessage(assistantMessage.id, { id: data.messageId });
    }
  });

  currentEventSource.addEventListener('delta', (event) => {
    const data = JSON.parse(event.data);
    const message = chatStore.messages.find((item) => item.id === assistantMessage.id);
    chatStore.updateMessage(assistantMessage.id, {
      content: `${message?.content || ''}${data.text || ''}`,
    });
    void scrollToBottom();
  });

  currentEventSource.addEventListener('citation', (event) => {
    chatStore.updateMessage(assistantMessage.id, {
      citations: JSON.parse(event.data),
    });
  });

  currentEventSource.addEventListener('done', () => {
    chatStore.updateMessage(assistantMessage.id, { loading: false });
    chatStore.generating = false;
    currentEventSource?.close();
    currentEventSource = null;
    void fetchSessions();
  });

  currentEventSource.onerror = () => {
    chatStore.updateMessage(assistantMessage.id, {
      loading: false,
      error: '回答生成中断，请重试',
    });
    chatStore.generating = false;
    currentEventSource?.close();
    currentEventSource = null;
  };
}

function stopGenerate() {
  if (currentEventSource) {
    currentEventSource.close();
    currentEventSource = null;
  }

  const loadingMessage = chatStore.messages.find((message) => message.role === 'ASSISTANT' && message.loading);
  if (loadingMessage) {
    chatStore.updateMessage(loadingMessage.id, {
      loading: false,
      stopped: true,
    });
  }

  chatStore.generating = false;
}

function openCitation(citation: Citation) {
  currentCitation.value = citation;
  citationVisible.value = true;
}

async function handleFeedback(payload: { messageId: string; feedbackType: 'LIKE' | 'DISLIKE' }) {
  await feedbackAnswer(payload);
  chatStore.updateMessage(payload.messageId, { feedbackType: payload.feedbackType });
  ElMessage.success('反馈已提交');
}

function handleRetry(message: ChatMessage) {
  const index = chatStore.messages.findIndex((item) => item.id === message.id);
  const previousQuestion = [...chatStore.messages]
    .slice(0, index)
    .reverse()
    .find((item) => item.role === 'USER');

  if (previousQuestion) {
    void sendQuestion(previousQuestion.content);
  }
}

watch(
  () => chatStore.currentSpaceId,
  () => {
    void fetchSessions();
  },
);

onMounted(() => {
  void fetchSpaces();
});

onBeforeUnmount(() => {
  stopGenerate();
});
</script>

<template>
  <section class="chat-workbench">
    <SessionSidebar
      class="chat-workbench__sessions"
      :sessions="chatStore.sessions"
      :active-session-id="chatStore.currentSessionId"
      :loading="sessionsLoading"
      @new-session="handleNewSession"
      @select-session="handleSelectSession"
      @refresh="fetchSessions"
    />

    <main class="chat-workbench__main">
      <div class="chat-workbench__toolbar">
        <el-select
          :model-value="chatStore.currentSpaceId"
          :loading="spacesLoading"
          placeholder="请选择知识库"
          class="chat-workbench__space"
          @update:model-value="handleSpaceChange"
        >
          <el-option v-for="space in spaces" :key="space.id" :label="space.name" :value="space.id" />
        </el-select>

        <el-tag v-if="chatStore.generating" type="primary">回答生成中</el-tag>
        <el-tag v-else-if="chatStore.currentSessionId" type="success">会话进行中</el-tag>
        <el-tag v-else type="info">新会话</el-tag>
      </div>

      <el-alert
        v-if="!spacesLoading && !hasSpaces"
        title="当前账号暂无可访问的知识库"
        type="warning"
        show-icon
        :closable="false"
      />

      <ChatMessageList
        ref="messageListRef"
        :messages="chatStore.messages"
        @open-citation="openCitation"
        @feedback="handleFeedback"
        @retry="handleRetry"
      />

      <ChatInput
        :loading="chatStore.generating"
        :disabled="!chatStore.currentSpaceId || !hasSpaces"
        @send="sendQuestion"
        @stop="stopGenerate"
      />
    </main>

    <CitationDrawer v-model="citationVisible" :citation="currentCitation" />
  </section>
</template>

<style scoped lang="scss">
.chat-workbench {
  display: grid;
  height: calc(100vh - 56px - 40px - 36px);
  min-height: 560px;
  grid-template-columns: 260px minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  background: #ffffff;
}

.chat-workbench__main {
  display: grid;
  min-width: 0;
  min-height: 0;
  grid-template-rows: auto auto 1fr auto;
}

.chat-workbench__toolbar {
  display: flex;
  min-height: 56px;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 22px;
  border-bottom: 1px solid #d9e2ef;
}

.chat-workbench__space {
  width: min(360px, 100%);
}

@media (max-width: 900px) {
  .chat-workbench {
    height: auto;
    min-height: 640px;
    grid-template-columns: 1fr;
  }

  .chat-workbench__sessions {
    display: none;
  }
}
</style>
