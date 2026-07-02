<script setup lang="ts">
import dayjs from 'dayjs';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { getEvalReport } from '@/api/evaluation';
import BadcaseReasonTag from '@/components/evaluation/BadcaseReasonTag.vue';
import MetricCard from '@/components/evaluation/MetricCard.vue';
import { badcaseStatusMap, evalRunStatusMap } from '@/constants/evaluation';
import type { BadcaseStatus, EvalReport } from '@/types/evaluation';

const route = useRoute();

const report = ref<EvalReport | null>(null);
const loading = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);

const runId = computed(() => String(route.params.runId || ''));
const run = computed(() => report.value?.run);
const metrics = computed(() => report.value?.metrics || {});

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchReport() {
  if (!runId.value) {
    fetchError.value = '缺少评测运行 ID';
    return;
  }

  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    report.value = await getEvalReport(runId.value);
  } catch (error: any) {
    report.value = null;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问评测报告' : error?.message || '评测报告加载失败';
  } finally {
    loading.value = false;
  }
}

function formatPercent(value?: number) {
  return value === undefined || value === null ? undefined : (value * 100).toFixed(1);
}

function formatNumber(value?: number) {
  return value === undefined || value === null ? undefined : value.toFixed(0);
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function getBadcaseStatusMeta(status: BadcaseStatus) {
  return badcaseStatusMap[status];
}

onMounted(() => {
  void fetchReport();
});
</script>

<template>
  <section class="eval-report-page">
    <div class="eval-report-page__header">
      <div>
        <h2>评测报告</h2>
        <p>{{ run?.name || '查看评测指标和 badcase 明细' }}</p>
      </div>
      <div class="eval-report-page__header-actions">
        <el-button @click="$router.push({ name: 'EvalRunList' })">运行列表</el-button>
        <el-button type="primary" @click="$router.push({ name: 'BadcaseList' })">Badcase</el-button>
      </div>
    </div>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchReport">重试</el-button>
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="8" animated />

    <template v-else-if="report">
      <el-card shadow="never">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="运行状态">
            <el-tag v-if="run" :type="evalRunStatusMap[run.status].type">
              {{ evalRunStatusMap[run.status].text }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用例数">{{ run?.caseCount ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="失败用例">{{ run?.failedCaseCount ?? '-' }}</el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ formatTime(run?.startedAt || run?.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="完成时间">{{ formatTime(run?.finishedAt) }}</el-descriptions-item>
          <el-descriptions-item label="运行 ID">{{ run?.id }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <div class="eval-report-page__metrics">
        <MetricCard title="Recall@5" :value="formatPercent(metrics.recallAt5)" suffix="%" />
        <MetricCard title="引用准确率" :value="formatPercent(metrics.citationAccuracy)" suffix="%" />
        <MetricCard title="无答案率" :value="formatPercent(metrics.noAnswerRate)" suffix="%" />
        <MetricCard title="幻觉率" :value="formatPercent(metrics.hallucinationRate)" suffix="%" />
        <MetricCard title="平均响应时间" :value="formatNumber(metrics.avgLatencyMs)" suffix="ms" />
        <MetricCard title="平均 Token" :value="formatNumber(metrics.avgTokenCost)" />
        <MetricCard title="失败用例数" :value="metrics.failedCaseCount" />
      </div>

      <el-card shadow="never">
        <template #header>
          <strong>Badcase 明细</strong>
        </template>
        <el-table :data="report.badcases" row-key="id">
          <el-table-column prop="question" label="问题" min-width="220" show-overflow-tooltip />
          <el-table-column prop="answer" label="模型答案" min-width="240" show-overflow-tooltip />
          <el-table-column label="原因" width="120">
            <template #default="{ row }">
              <BadcaseReasonTag :reason="row.reason" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getBadcaseStatusMeta(row.status).type">{{ getBadcaseStatusMeta(row.status).text }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" width="170">
            <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
          </el-table-column>
          <template #empty>
            <el-empty description="暂无 badcase" />
          </template>
        </el-table>
      </el-card>
    </template>
  </section>
</template>

<style scoped lang="scss">
.eval-report-page {
  display: grid;
  gap: 14px;
}

.eval-report-page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  padding: 18px 20px;
  background: #ffffff;

  h2 {
    margin: 0;
    color: #172033;
    font-size: 20px;
  }

  p {
    margin: 8px 0 0;
    color: #63718a;
  }
}

.eval-report-page__header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.eval-report-page__metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}
</style>
