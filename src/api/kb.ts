import { request } from './request';
import type { PageResult } from '@/types/api';
import type { KnowledgeSpace } from '@/types/kb';
import type { KnowledgeSpacePayload, KnowledgeSpaceQuery, KnowledgeSpaceStatus } from '@/types/kb';

export function listAvailableSpaces() {
  return request.get<KnowledgeSpace[]>('/api/kb/spaces/available');
}

export function listKnowledgeSpaces(params: KnowledgeSpaceQuery) {
  return request.get<PageResult<KnowledgeSpace>>('/api/kb/spaces', { params });
}

export function createKnowledgeSpace(data: KnowledgeSpacePayload) {
  return request.post<void, KnowledgeSpacePayload>('/api/kb/spaces', data);
}

export function updateKnowledgeSpace(spaceId: string, data: KnowledgeSpacePayload) {
  return request.put<void, KnowledgeSpacePayload>(`/api/kb/spaces/${spaceId}`, data);
}

export function updateKnowledgeSpaceStatus(spaceId: string, status: KnowledgeSpaceStatus) {
  return request.put<void, { status: KnowledgeSpaceStatus }>(`/api/kb/spaces/${spaceId}/status`, { status });
}
