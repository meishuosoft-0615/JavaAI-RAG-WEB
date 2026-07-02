import { defineStore } from 'pinia';

import type { ChatMessage, ChatSession } from '@/types/chat';

export const useChatStore = defineStore('chat', {
  state: () => ({
    currentSpaceId: '',
    currentSessionId: '',
    sessions: [] as ChatSession[],
    messages: [] as ChatMessage[],
    generating: false,
  }),
  actions: {
    setCurrentSpace(spaceId: string) {
      this.currentSpaceId = spaceId;
      this.currentSessionId = '';
      this.sessions = [];
      this.messages = [];
      this.generating = false;
    },
    setSessions(sessions: ChatSession[]) {
      this.sessions = sessions;
    },
    setCurrentSession(sessionId: string) {
      this.currentSessionId = sessionId;
    },
    appendMessage(message: ChatMessage) {
      this.messages.push(message);
    },
    updateMessage(id: string, patch: Partial<ChatMessage>) {
      const message = this.messages.find((item) => item.id === id);
      if (message) {
        Object.assign(message, patch);
      }
    },
    resetCurrentChat() {
      this.currentSessionId = '';
      this.messages = [];
      this.generating = false;
    },
  },
});
