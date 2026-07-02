import { request } from './request';
import type { PageResult } from '@/types/api';
import type { IndexTask, IndexTaskQuery } from '@/types/index-task';

export function listIndexTasks(params: IndexTaskQuery) {
  return request.get<PageResult<IndexTask>>('/api/index/tasks', { params });
}

export function retryIndexTask(taskId: string) {
  return request.post<void>(`/api/index/tasks/${taskId}/retry`);
}

export function batchRetryIndexTasks(taskIds: string[]) {
  return request.post<void, { taskIds: string[] }>('/api/index/tasks/batch-retry', { taskIds });
}

export function rebuildAllIndexes(spaceId?: string) {
  return request.post<void, { spaceId?: string }>('/api/index/tasks/rebuild-all', { spaceId });
}
