import type { TagProps } from 'element-plus';
import type { AuditLogType, AuditResult } from '@/types/audit';

export const auditLogTypeMap: Record<AuditLogType, { text: string; type: TagProps['type'] }> = {
  CHAT: { text: '问答审计', type: 'primary' },
  DOCUMENT_ACCESS: { text: '文档访问', type: 'warning' },
  ADMIN_OPERATION: { text: '后台操作', type: 'success' },
  AUTH: { text: '登录认证', type: 'info' },
};

export const auditResultMap: Record<AuditResult, { text: string; type: TagProps['type'] }> = {
  SUCCESS: { text: '成功', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
};

export const auditLogTypeOptions = Object.entries(auditLogTypeMap).map(([value, option]) => ({
  value,
  label: option.text,
}));

export const auditResultOptions = Object.entries(auditResultMap).map(([value, option]) => ({
  value,
  label: option.text,
}));
