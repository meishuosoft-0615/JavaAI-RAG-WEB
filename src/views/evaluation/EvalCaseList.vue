<script setup lang="ts">
import { ElMessage, ElMessageBox, type TableInstance } from 'element-plus';
import dayjs from 'dayjs';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { deleteEvalCase, listEvalCases, runEvaluation } from '@/api/evaluation';
import EvalCaseDialog from '@/components/evaluation/EvalCaseDialog.vue';
import type { EvalCase, EvalCaseQuery } from '@/types/evaluation';
import { hasPermission } from '@/utils/permission';

const route = useRoute();
const router = useRouter();

const tableRef = ref<TableInstance>();
const records = ref<EvalCase[]>([]);
const total = ref(0);
const loading = ref(false);
const running = ref(false);
const dialogVisible = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);
const selectedCases = ref<EvalCase[]>([]);

const query = reactive<EvalCaseQuery>({
  keyword: '',
  enabled: '',
  page: 1,
  pageSize: 10,
});

const canManageEval = computed(() => hasPermission('eval:manage'));

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.enabled =
    route.query.enabled === 'true'
      ? true
      : route.query.enabled === 'false'
        ? false
        : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'EvalCaseList',
    query: {
      keyword: query.keyword || undefined,
      enabled: query.enabled === '' ? undefined : String(query.enabled),
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchCases() {
  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listEvalCases(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问评测用例' : error?.message || '评测用例加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchCases();
}

function handleReset() {
  query.keyword = '';
  query.enabled = '';
  query.page = 1;
  void fetchCases();
}

function formatTime(value: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function handleSelectionChange(selection: EvalCase[]) {
  selectedCases.value = selection;
}

async function handleRunEvaluation() {
  await ElMessageBox.confirm(
    selectedCases.value.length > 0
      ? `确认执行选中的 ${selectedCases.value.length} 条评测用例吗？`
      : '确认执行全部启用的评测用例吗？',
    '执行评测',
    {
      type: 'warning',
      confirmButtonText: '执行',
      cancelButtonText: '取消',
    },
  );
  running.value = true;
  try {
    const run = await runEvaluation({
      name: `评测运行 ${dayjs().format('YYYY-MM-DD HH:mm')}`,
      caseIds: selectedCases.value.map((item) => item.id),
    });
    ElMessage.success('评测任务已提交');
    await router.push({ name: 'EvalReport', params: { runId: run.id } });
  } finally {
    running.value = false;
  }
}

async function handleDelete(row: EvalCase) {
  await ElMessageBox.confirm(`确认删除该评测用例吗？`, '删除评测用例', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消',
  });
  await deleteEvalCase(row.id);
  ElMessage.success('评测用例已删除');
  await fetchCases();
}

onMounted(() => {
  readQueryFromRoute();
  void fetchCases();
});
</script>

<template>
  <section class="eval-case-page">
    <div class="eval-case-page__header">
      <div>
        <h2>评测用例</h2>
        <p>维护用于验证 RAG 问答效果的问题集，并发起评测运行。</p>
      </div>
      <div class="eval-case-page__header-actions">
        <el-button :disabled="!canManageEval" @click="dialogVisible = true">新增问题</el-button>
        <el-button type="primary" :loading="running" :disabled="!canManageEval" @click="handleRunEvaluation">
          执行评测
        </el-button>
      </div>
    </div>

    <el-card shadow="never" class="eval-case-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="10">
            <el-form-item label="关键字">
              <el-input v-model.trim="query.keyword" clearable placeholder="问题或期望答案" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="6">
            <el-form-item label="启用状态">
              <el-select v-model="query.enabled" clearable placeholder="全部">
                <el-option label="启用" :value="true" />
                <el-option label="停用" :value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item class="eval-case-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchCases">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never">
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="records"
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column prop="question" label="问题" min-width="240" show-overflow-tooltip />
        <el-table-column prop="expectedAnswer" label="期望答案" min-width="240" show-overflow-tooltip />
        <el-table-column label="标签" min-width="160">
          <template #default="{ row }">
            <el-tag v-for="tag in row.tags || []" :key="tag" class="eval-case-page__tag" type="info">
              {{ tag }}
            </el-tag>
            <span v-if="!row.tags?.length">-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdByName" label="创建人" width="120" />
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" :disabled="!canManageEval" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无评测用例" />
        </template>
      </el-table>

      <div class="eval-case-page__pagination">
        <span>已选择 {{ selectedCases.length }} 条</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchCases"
          @size-change="handleSearch"
        />
      </div>
    </el-card>

    <EvalCaseDialog v-model="dialogVisible" @success="fetchCases" />
  </section>
</template>

<style scoped lang="scss">
.eval-case-page {
  display: grid;
  gap: 14px;
}

.eval-case-page__header {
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

.eval-case-page__header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.eval-case-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.eval-case-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.eval-case-page__tag {
  margin-right: 6px;
}

.eval-case-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}

@media (max-width: 760px) {
  .eval-case-page__header,
  .eval-case-page__pagination {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
