import { request } from './request';
import type { PageResult } from '@/types/api';
import type { DocumentPermission, DocumentQuery, KbDocument } from '@/types/document';

export function listDocuments(params: DocumentQuery) {
  return request.get<PageResult<KbDocument>>('/api/kb/documents', { params });
}

export function uploadDocument(spaceId: string, formData: FormData) {
  return request.post<void, FormData>(`/api/kb/spaces/${spaceId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function buildDocumentIndex(documentId: string) {
  return request.post<void>(`/api/kb/documents/${documentId}/index`);
}

export function deleteDocument(documentId: string) {
  return request.delete<void>(`/api/kb/documents/${documentId}`);
}

export function getDocumentPermission(documentId: string) {
  return request.get<DocumentPermission>(`/api/kb/documents/${documentId}/permissions`);
}

export function updateDocumentPermission(documentId: string, data: DocumentPermission) {
  return request.put<void, DocumentPermission>(`/api/kb/documents/${documentId}/permissions`, data);
}
