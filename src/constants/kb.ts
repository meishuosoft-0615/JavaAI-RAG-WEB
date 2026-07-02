import type { TagProps } from 'element-plus';
import type { KnowledgeSpaceStatus } from '@/types/kb';

export const knowledgeSpaceStatusMap: Record<KnowledgeSpaceStatus, { text: string; type: TagProps['type'] }> = {
  ENABLED: { text: '启用', type: 'success' },
  DISABLED: { text: '停用', type: 'info' },
};

export const knowledgeSpaceStatusOptions = Object.entries(knowledgeSpaceStatusMap).map(([value, option]) => ({
  value,
  label: option.text,
}));
