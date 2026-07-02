import type { TagProps } from 'element-plus';
import type { IndexTaskStatus, IndexTaskType } from '@/types/index-task';

export const indexTaskStatusMap: Record<IndexTaskStatus, { text: string; type: TagProps['type'] }> = {
  PENDING: { text: '待处理', type: 'info' },
  RUNNING: { text: '运行中', type: 'primary' },
  SUCCESS: { text: '成功', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
};

export const indexTaskTypeMap: Record<IndexTaskType, string> = {
  BUILD: '构建索引',
  REBUILD: '重建索引',
  DELETE: '删除索引',
};

export const indexTaskStatusOptions = Object.entries(indexTaskStatusMap).map(([value, option]) => ({
  value,
  label: option.text,
}));

export const indexTaskTypeOptions = Object.entries(indexTaskTypeMap).map(([value, label]) => ({
  value,
  label,
}));
