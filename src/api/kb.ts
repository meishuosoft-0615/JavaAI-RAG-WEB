import { request } from './request';
import type { KnowledgeSpace } from '@/types/kb';

export function listAvailableSpaces() {
  return request.get<KnowledgeSpace[]>('/api/kb/spaces/available');
}
