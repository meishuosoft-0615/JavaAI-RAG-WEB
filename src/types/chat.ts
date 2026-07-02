export type ChatRole = 'USER' | 'ASSISTANT';

export type Citation = {
  citationId: string;
  documentId: string;
  documentTitle: string;
  documentVersion?: number;
  sectionTitle?: string;
  pageNo?: number;
  chunkId?: string;
  snippet: string;
  sourceUrl?: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  citations: Citation[];
  loading: boolean;
  error: string;
  stopped: boolean;
  feedbackType?: 'LIKE' | 'DISLIKE';
  createdAt: string;
};

export type ChatSession = {
  id: string;
  title: string;
  spaceId: string;
  updatedAt: string;
};

export type AskQuestionParams = {
  spaceId: string;
  sessionId?: string;
  question: string;
};

export type AskQuestionResult = {
  sessionId: string;
  messageId?: string;
  answer: string;
  citations: Citation[];
};

export type FeedbackAnswerPayload = {
  messageId: string;
  feedbackType: 'LIKE' | 'DISLIKE';
  reason?: string;
};
