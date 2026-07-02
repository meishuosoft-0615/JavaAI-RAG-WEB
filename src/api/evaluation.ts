import { request } from './request';
import type { PageResult } from '@/types/api';
import type {
  Badcase,
  BadcaseQuery,
  BadcaseReason,
  BadcaseStatus,
  CreateEvalCasePayload,
  EvalCase,
  EvalCaseQuery,
  EvalReport,
  EvalRun,
  EvalRunQuery,
  RunEvaluationPayload,
} from '@/types/evaluation';

export function listEvalCases(params: EvalCaseQuery) {
  return request.get<PageResult<EvalCase>>('/api/evaluation/cases', { params });
}

export function createEvalCase(data: CreateEvalCasePayload) {
  return request.post<void, CreateEvalCasePayload>('/api/evaluation/cases', data);
}

export function deleteEvalCase(caseId: string) {
  return request.delete<void>(`/api/evaluation/cases/${caseId}`);
}

export function runEvaluation(data: RunEvaluationPayload) {
  return request.post<EvalRun, RunEvaluationPayload>('/api/evaluation/runs', data);
}

export function listEvalRuns(params: EvalRunQuery) {
  return request.get<PageResult<EvalRun>>('/api/evaluation/runs', { params });
}

export function getEvalReport(runId: string) {
  return request.get<EvalReport>(`/api/evaluation/reports/${runId}`);
}

export function listBadcases(params: BadcaseQuery) {
  return request.get<PageResult<Badcase>>('/api/evaluation/badcases', { params });
}

export function updateBadcase(data: {
  badcaseId: string;
  reason?: BadcaseReason;
  status?: BadcaseStatus;
  fixAction?: string;
}) {
  const { badcaseId, ...payload } = data;
  return request.put<void, Omit<typeof data, 'badcaseId'>>(`/api/evaluation/badcases/${badcaseId}`, payload);
}
