<script setup lang="ts">
import dayjs from 'dayjs';
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { listEvalRuns } from '@/api/evaluation';
import { evalRunStatusMap, evalRunStatusOptions } from '@/constants/evaluation';
import type { EvalRun, EvalRunQuery, EvalRunStatus } from '@/types/evaluation';

const route = useRoute();
const router = useRouter();

const records = ref<EvalRun[]>([]);
const total = ref(0);
const loading = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);

const query = reactive<EvalRunQuery>({
  keyword: '',
  status: '',
  page: 1,
  pageSize: 10,
});

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.status = typeof route.query.status === 'string' ? (route.query.status as EvalRunQuery['status']) : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'EvalRunList',
    query: {
      keyword: query.keyword || undefined,
      status: query.status || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchRuns() {
  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listEvalRuns(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问评测运行' : error?.message || '评测运行加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchRuns();
}

function handleReset() {
  query.keyword = '';
  query.status = '';
  query.page = 1;
  void fetchRuns();
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function formatPercent(value?: number) {
  return value === undefined || value === null ? '-' : `${(value * 100).toFixed(1)}%`;
}

function getRunStatusMeta(status: EvalRunStatus) {
  return evalRunStatusMap[status];
}

onMounted(() => {
  readQueryFromRoute();
  void fetchRuns();
});
</script>

<template>
  <section class="eval-run-page">
    <div class="eval-run-page__header">
      <div>
        <h2>评测运行</h2>
        <p>查看每次评测执行状态和核心指标，进入报告定位问题。</p>
      </div>
      <el-button type="primary" @click="$router.push({ name: 'EvalCaseList' })">返回用例</el-button>
    </div>

    <el-card shadow="never" class="eval-run-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="10">
            <el-form-item label="运行名称">
              <el-input v-model.trim="query.keyword" clearable placeholder="请输入运行名称" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="6">
            <el-form-item label="状态">
              <el-select v-model="query.status" clearable placeholder="全部状态">
                <el-option
                  v-for="option in evalRunStatusOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item class="eval-run-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchRuns">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="records" row-key="id">
        <el-table-column prop="name" label="运行名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="getRunStatusMeta(row.status).type">{{ getRunStatusMeta(row.status).text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="caseCount" label="用例数" width="90" />
        <el-table-column label="Recall@5" width="110">
          <template #default="{ row }">{{ formatPercent(row.recallAt5) }}</template>
        </el-table-column>
        <el-table-column label="引用准确率" width="120">
          <template #default="{ row }">{{ formatPercent(row.citationAccuracy) }}</template>
        </el-table-column>
        <el-table-column label="失败用例" width="100">
          <template #default="{ row }">{{ row.failedCaseCount ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="开始时间" width="170">
          <template #default="{ row }">{{ formatTime(row.startedAt || row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="完成时间" width="170">
          <template #default="{ row }">{{ formatTime(row.finishedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push({ name: 'EvalReport', params: { runId: row.id } })">
              查看报告
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无评测运行" />
        </template>
      </el-table>

      <div class="eval-run-page__pagination">
        <span>共 {{ total }} 条运行记录</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchRuns"
          @size-change="handleSearch"
        />
      </div>
    </el-card>
  </section>
</template>

<style scoped lang="scss">
.eval-run-page {
  display: grid;
  gap: 14px;
}

.eval-run-page__header {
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

.eval-run-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.eval-run-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.eval-run-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}
</style>
