export type ChatStreamParams = {
  baseUrl: string;
  spaceId: string;
  question: string;
  token: string;
  sessionId?: string;
};

export function createChatEventSource(params: ChatStreamParams) {
  const query = new URLSearchParams({
    spaceId: params.spaceId,
    question: params.question,
    token: params.token,
  });

  if (params.sessionId) {
    query.set('sessionId', params.sessionId);
  }

  const baseUrl = params.baseUrl.replace(/\/$/, '');
  return new EventSource(`${baseUrl}/api/chat/stream?${query.toString()}`);
}
