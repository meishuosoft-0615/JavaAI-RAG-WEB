import { request } from './request';
import type { PageResult } from '@/types/api';
import type { AuditLog, AuditLogQuery } from '@/types/audit';

export function listAuditLogs(params: AuditLogQuery) {
  return request.get<PageResult<AuditLog>>('/api/audit/logs', { params });
}

export function exportAuditLogs(params: Omit<AuditLogQuery, 'page' | 'pageSize'>) {
  return request.get<Blob>('/api/audit/logs/export', {
    params,
    responseType: 'blob',
  });
}
