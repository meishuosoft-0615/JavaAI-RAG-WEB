import type { TagProps } from 'element-plus';
import type { DocumentStatus } from '@/types/document';

export const documentStatusMap: Record<DocumentStatus, { text: string; type: TagProps['type'] }> = {
  UPLOADED: { text: '已上传', type: 'info' },
  PARSING: { text: '解析中', type: 'warning' },
  CHUNKING: { text: '切片中', type: 'warning' },
  EMBEDDING: { text: '向量化中', type: 'warning' },
  INDEXED: { text: '已索引', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
  DISABLED: { text: '已停用', type: 'info' },
};

export const documentFileTypes = ['PDF', 'DOCX', 'MD', 'TXT'];

export const documentStatusOptions = Object.entries(documentStatusMap).map(([value, option]) => ({
  value,
  label: option.text,
}));
