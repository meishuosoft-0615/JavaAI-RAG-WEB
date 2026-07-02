export type IndexTaskStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export type IndexTaskType = 'BUILD' | 'REBUILD' | 'DELETE';

export type IndexTask = {
  id: string;
  spaceId?: string;
  documentId: string;
  documentTitle: string;
  taskType: IndexTaskType;
  status: IndexTaskStatus;
  progress?: number;
  retryCount: number;
  errorMsg?: string;
  startedAt?: string;
  finishedAt?: string;
  createdAt?: string;
};

export type IndexTaskQuery = {
  keyword?: string;
  status?: IndexTaskStatus | '';
  taskType?: IndexTaskType | '';
  startedFrom?: string;
  startedTo?: string;
  page: number;
  pageSize: number;
};
