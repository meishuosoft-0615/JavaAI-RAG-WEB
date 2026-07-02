export type DocumentStatus =
  | 'UPLOADED'
  | 'PARSING'
  | 'CHUNKING'
  | 'EMBEDDING'
  | 'INDEXED'
  | 'FAILED'
  | 'DISABLED';

export type KbDocument = {
  id: string;
  spaceId: string;
  title: string;
  fileName: string;
  fileType: string;
  fileSize?: number;
  version: number;
  status: DocumentStatus;
  chunkCount: number;
  errorMsg?: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type DocumentQuery = {
  spaceId: string;
  keyword?: string;
  fileType?: string;
  status?: DocumentStatus | '';
  createdByName?: string;
  page: number;
  pageSize: number;
};

export type DocumentPermission = {
  departmentIds: string[];
  roleIds: string[];
  userIds: string[];
};
