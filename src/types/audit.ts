export type AuditLogType = 'CHAT' | 'DOCUMENT_ACCESS' | 'ADMIN_OPERATION' | 'AUTH';

export type AuditResult = 'SUCCESS' | 'FAILED';

export type AuditLog = {
  id: string;
  tenantId?: string;
  logType: AuditLogType;
  action: string;
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  userId: string;
  username: string;
  realName?: string;
  clientIp?: string;
  requestUri?: string;
  requestMethod?: string;
  result: AuditResult;
  errorMsg?: string;
  createdAt: string;
};

export type AuditLogQuery = {
  logType?: AuditLogType | '';
  action?: string;
  username?: string;
  resourceType?: string;
  result?: AuditResult | '';
  createdFrom?: string;
  createdTo?: string;
  page: number;
  pageSize: number;
};
