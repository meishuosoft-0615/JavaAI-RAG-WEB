<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { askQuestion, feedbackAnswer, listChatSessions } from '@/api/chat';
import { listAvailableSpaces } from '@/api/kb';
import CitationDrawer from '@/components/chat/CitationDrawer.vue';
import { useAuthStore } from '@/stores/auth';
import { useChatStore } from '@/stores/chat';
import { useUiStore } from '@/stores/ui';
import type { ChatMessage, ChatSession, Citation } from '@/types/chat';
import type { KnowledgeSpace } from '@/types/kb';
import { createChatEventSource } from '@/utils/sse';
import EnterpriseChat from '@/views/chat/themes/EnterpriseChat.vue';
import GrowthChat from '@/views/chat/themes/GrowthChat.vue';
import SmallBusinessChat from '@/views/chat/themes/SmallBusinessChat.vue';

const authStore = useAuthStore();
const chatStore = useChatStore();
const uiStore = useUiStore();
const themeComponent = computed(() => ({ small: SmallBusinessChat, growth: GrowthChat, enterprise: EnterpriseChat })[uiStore.themeVariant]);

const spaces = ref<KnowledgeSpace[]>([]);
const spacesLoading = ref(false);
const sessionsLoading = ref(false);
const citationVisible = ref(false);
const currentCitation = ref<Citation | null>(null);
let currentEventSource: EventSource | null = null;

const hasSpaces = computed(() => spaces.value.length > 0);

function createEmptyAssistantMessage(id = crypto.randomUUID()): ChatMessage {
  return { id, role: 'ASSISTANT', content: '', citations: [], loading: true, error: '', stopped: false, createdAt: new Date().toISOString() };
}

function createUserMessage(question: string): ChatMessage {
  return { id: crypto.randomUUID(), role: 'USER', content: question, citations: [], loading: false, error: '', stopped: false, createdAt: new Date().toISOString() };
}

async function scrollToBottom() {
  await nextTick();
  const element = document.querySelector<HTMLElement>('.chat-message-list');
  if (element) element.scrollTop = element.scrollHeight;
}

async function fetchSpaces() {
  spacesLoading.value = true;
  try {
    spaces.value = await listAvailableSpaces();
    if (!chatStore.currentSpaceId && spaces.value.length > 0) chatStore.setCurrentSpace(spaces.value[0].id);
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
  if (!chatStore.currentSpaceId || chatStore.generating) return;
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
    const result = await askQuestion({ spaceId: chatStore.currentSpaceId, sessionId: chatStore.currentSessionId, question });
    chatStore.currentSessionId = result.sessionId;
    chatStore.updateMessage(assistantMessage.id, { id: result.messageId || assistantMessage.id, content: result.answer, citations: result.citations || [], loading: false });
    void fetchSessions();
  } catch (error: any) {
    chatStore.updateMessage(assistantMessage.id, { loading: false, error: error?.message || '回答生成失败，请重试' });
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

  currentEventSource = createChatEventSource({ baseUrl: import.meta.env.VITE_API_BASE_URL, spaceId: chatStore.currentSpaceId, sessionId: chatStore.currentSessionId, question, token: authStore.token });
  currentEventSource.addEventListener('metadata', (event) => {
    const data = JSON.parse(event.data);
    if (data.sessionId) chatStore.currentSessionId = data.sessionId;
    if (data.messageId) chatStore.updateMessage(assistantMessage.id, { id: data.messageId });
  });
  currentEventSource.addEventListener('delta', (event) => {
    const data = JSON.parse(event.data);
    const message = chatStore.messages.find((item) => item.id === assistantMessage.id);
    chatStore.updateMessage(assistantMessage.id, { content: `${message?.content || ''}${data.text || ''}` });
    void scrollToBottom();
  });
  currentEventSource.addEventListener('citation', (event) => {
    chatStore.updateMessage(assistantMessage.id, { citations: JSON.parse(event.data) });
  });
  currentEventSource.addEventListener('done', () => {
    chatStore.updateMessage(assistantMessage.id, { loading: false });
    chatStore.generating = false;
    currentEventSource?.close();
    currentEventSource = null;
    void fetchSessions();
  });
  currentEventSource.onerror = () => {
    chatStore.updateMessage(assistantMessage.id, { loading: false, error: '回答生成中断，请重试' });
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
  if (loadingMessage) chatStore.updateMessage(loadingMessage.id, { loading: false, stopped: true });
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
  const previousQuestion = [...chatStore.messages].slice(0, index).reverse().find((item) => item.role === 'USER');
  if (previousQuestion) void sendQuestion(previousQuestion.content);
}

watch(() => chatStore.currentSpaceId, () => void fetchSessions());
onMounted(() => void fetchSpaces());
onBeforeUnmount(() => stopGenerate());
</script>

<template>
  <Transition name="chat-theme" mode="out-in">
    <component
      :is="themeComponent"
      :key="uiStore.themeVariant"
      :spaces="spaces"
      :sessions="chatStore.sessions"
      :messages="chatStore.messages"
      :current-space-id="chatStore.currentSpaceId"
      :current-session-id="chatStore.currentSessionId"
      :spaces-loading="spacesLoading"
      :sessions-loading="sessionsLoading"
      :generating="chatStore.generating"
      :has-spaces="hasSpaces"
      @new-session="handleNewSession"
      @select-session="handleSelectSession"
      @space-change="handleSpaceChange"
      @send="sendQuestion"
      @stop="stopGenerate"
      @open-citation="openCitation"
      @feedback="handleFeedback"
      @retry="handleRetry"
    />
  </Transition>
  <CitationDrawer v-model="citationVisible" :citation="currentCitation" />
</template>

<style scoped>
.chat-theme-enter-active, .chat-theme-leave-active { transition: opacity .16s ease, transform .16s ease; }
.chat-theme-enter-from { opacity: 0; transform: translateY(5px); }.chat-theme-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
