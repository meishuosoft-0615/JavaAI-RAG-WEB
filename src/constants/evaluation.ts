import type { TagProps } from 'element-plus';
import type { BadcaseReason, BadcaseStatus, EvalRunStatus } from '@/types/evaluation';

export const evalRunStatusMap: Record<EvalRunStatus, { text: string; type: TagProps['type'] }> = {
  PENDING: { text: '待执行', type: 'info' },
  RUNNING: { text: '执行中', type: 'primary' },
  SUCCESS: { text: '成功', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
};

export const badcaseReasonMap: Record<BadcaseReason, { text: string; type: TagProps['type'] }> = {
  RETRIEVAL_MISS: { text: '召回遗漏', type: 'warning' },
  WRONG_CITATION: { text: '引用错误', type: 'danger' },
  HALLUCINATION: { text: '模型幻觉', type: 'danger' },
  NO_PERMISSION: { text: '权限误杀', type: 'warning' },
  OUTDATED_DOCUMENT: { text: '命中过期文档', type: 'info' },
  QUESTION_AMBIGUOUS: { text: '用户问题模糊', type: 'info' },
};

export const badcaseStatusMap: Record<BadcaseStatus, { text: string; type: TagProps['type'] }> = {
  OPEN: { text: '待处理', type: 'warning' },
  FIXED: { text: '已修复', type: 'success' },
  IGNORED: { text: '已忽略', type: 'info' },
};

export const evalRunStatusOptions = Object.entries(evalRunStatusMap).map(([value, option]) => ({
  value,
  label: option.text,
}));

export const badcaseReasonOptions = Object.entries(badcaseReasonMap).map(([value, option]) => ({
  value,
  label: option.text,
}));

export const badcaseStatusOptions = Object.entries(badcaseStatusMap).map(([value, option]) => ({
  value,
  label: option.text,
}));
