export type EvalRunStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export type BadcaseReason =
  | 'RETRIEVAL_MISS'
  | 'WRONG_CITATION'
  | 'HALLUCINATION'
  | 'NO_PERMISSION'
  | 'OUTDATED_DOCUMENT'
  | 'QUESTION_AMBIGUOUS';

export type BadcaseStatus = 'OPEN' | 'FIXED' | 'IGNORED';

export type EvalCase = {
  id: string;
  question: string;
  expectedAnswer?: string;
  tags?: string[];
  enabled: boolean;
  createdByName: string;
  updatedAt: string;
};

export type EvalCaseQuery = {
  keyword?: string;
  enabled?: boolean | '';
  page: number;
  pageSize: number;
};

export type CreateEvalCasePayload = {
  question: string;
  expectedAnswer?: string;
  tags?: string[];
  enabled: boolean;
};

export type RunEvaluationPayload = {
  name: string;
  caseIds?: string[];
};

export type EvalRun = {
  id: string;
  name: string;
  status: EvalRunStatus;
  caseCount: number;
  recallAt5?: number;
  citationAccuracy?: number;
  hallucinationRate?: number;
  noAnswerRate?: number;
  avgLatencyMs?: number;
  avgTokenCost?: number;
  failedCaseCount?: number;
  startedAt?: string;
  finishedAt?: string;
  createdAt?: string;
  errorMsg?: string;
};

export type EvalRunQuery = {
  keyword?: string;
  status?: EvalRunStatus | '';
  page: number;
  pageSize: number;
};

export type Badcase = {
  id: string;
  runId?: string;
  question: string;
  answer: string;
  expectedAnswer?: string;
  citationSummary?: string;
  reason?: BadcaseReason;
  status: BadcaseStatus;
  fixAction?: string;
  createdAt: string;
  updatedAt?: string;
};

export type BadcaseQuery = {
  keyword?: string;
  reason?: BadcaseReason | '';
  status?: BadcaseStatus | '';
  page: number;
  pageSize: number;
};

export type EvalReport = {
  run: EvalRun;
  metrics: {
    recallAt5?: number;
    citationAccuracy?: number;
    noAnswerRate?: number;
    hallucinationRate?: number;
    avgLatencyMs?: number;
    avgTokenCost?: number;
    failedCaseCount?: number;
  };
  badcases: Badcase[];
};
