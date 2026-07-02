import { request } from './request';
import type {
  AskQuestionParams,
  AskQuestionResult,
  ChatSession,
  Citation,
  FeedbackAnswerPayload,
} from '@/types/chat';

export function listChatSessions(spaceId: string) {
  return request.get<ChatSession[]>('/api/chat/sessions', {
    params: { spaceId },
  });
}

export function createChatSession(spaceId: string) {
  return request.post<ChatSession, { spaceId: string }>('/api/chat/sessions', { spaceId });
}

export function askQuestion(data: AskQuestionParams) {
  return request.post<AskQuestionResult, AskQuestionParams>('/api/chat/ask', data);
}

export function getCitationDetail(citationId: string) {
  return request.get<Citation>(`/api/chat/citations/${citationId}`);
}

export function feedbackAnswer(data: FeedbackAnswerPayload) {
  return request.post<void, FeedbackAnswerPayload>('/api/chat/feedback', data);
}
