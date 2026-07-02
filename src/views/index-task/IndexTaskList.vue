<script setup lang="ts">
import { ElMessage, ElMessageBox, type TableInstance } from 'element-plus';
import dayjs from 'dayjs';
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  batchRetryIndexTasks,
  listIndexTasks,
  rebuildAllIndexes,
  retryIndexTask,
} from '@/api/index-task';
import { indexTaskStatusOptions, indexTaskTypeMap, indexTaskTypeOptions } from '@/constants/index-task';
import IndexTaskStatusTag from '@/components/index-task/IndexTaskStatusTag.vue';
import type { IndexTask, IndexTaskQuery } from '@/types/index-task';
import { hasPermission } from '@/utils/permission';

const route = useRoute();
const router = useRouter();

const tableRef = ref<TableInstance>();
const records = ref<IndexTask[]>([]);
const total = ref(0);
const loading = ref(false);
const rebuildSubmitting = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);
const selectedTasks = ref<IndexTask[]>([]);
const dateRange = ref<[string, string] | []>([]);
let refreshTimer: number | undefined;

const query = reactive<IndexTaskQuery>({
  keyword: '',
  status: '',
  taskType: '',
  page: 1,
  pageSize: 10,
});

const canManageIndex = computed(() => hasPermission('index:manage'));
const hasRunningTasks = computed(() =>
  records.value.some((task) => task.status === 'PENDING' || task.status === 'RUNNING'),
);
const failedSelectedTasks = computed(() => selectedTasks.value.filter((task) => task.status === 'FAILED'));
const autoRefreshText = computed(() => {
  if (!hasRunningTasks.value) {
    return '暂无运行中任务';
  }
  return globalThis.document?.visibilityState === 'visible' ? '运行中任务自动刷新中' : '页面隐藏，自动刷新已暂停';
});

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.status = typeof route.query.status === 'string' ? (route.query.status as IndexTaskQuery['status']) : '';
  query.taskType = typeof route.query.taskType === 'string' ? (route.query.taskType as IndexTaskQuery['taskType']) : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);

  if (typeof route.query.startedFrom === 'string' && typeof route.query.startedTo === 'string') {
    dateRange.value = [route.query.startedFrom, route.query.startedTo];
  }
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'IndexTaskList',
    query: {
      keyword: query.keyword || undefined,
      status: query.status || undefined,
      taskType: query.taskType || undefined,
      startedFrom: query.startedFrom || undefined,
      startedTo: query.startedTo || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function updateDateQuery() {
  if (dateRange.value.length === 2) {
    query.startedFrom = dateRange.value[0];
    query.startedTo = dateRange.value[1];
    return;
  }

  query.startedFrom = undefined;
  query.startedTo = undefined;
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchTasks(options: { silent?: boolean } = {}) {
  updateDateQuery();
  if (!options.silent) {
    loading.value = true;
  }
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listIndexTasks(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问索引任务' : error?.message || '索引任务加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchTasks();
}

function handleReset() {
  query.keyword = '';
  query.status = '';
  query.taskType = '';
  dateRange.value = [];
  query.page = 1;
  void fetchTasks();
}

function handleSelectionChange(selection: IndexTask[]) {
  selectedTasks.value = selection;
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function getProgress(task: IndexTask) {
  if (task.status === 'SUCCESS') {
    return 100;
  }
  if (task.status === 'PENDING') {
    return 0;
  }
  return Math.min(Math.max(task.progress || 0, 0), 100);
}

function getTaskTypeText(taskType: IndexTask['taskType']) {
  return indexTaskTypeMap[taskType] || taskType;
}

async function handleRetry(task: IndexTask) {
  await ElMessageBox.confirm(`确认重试“${task.documentTitle}”的索引任务吗？`, '重试任务', {
    type: 'warning',
    confirmButtonText: '重试',
    cancelButtonText: '取消',
  });
  await retryIndexTask(task.id);
  ElMessage.success('重试任务已提交');
  await fetchTasks();
}

async function handleBatchRetry() {
  if (failedSelectedTasks.value.length === 0) {
    ElMessage.warning('请选择失败任务');
    return;
  }

  await ElMessageBox.confirm(`确认重试选中的 ${failedSelectedTasks.value.length} 个失败任务吗？`, '批量重试', {
    type: 'warning',
    confirmButtonText: '批量重试',
    cancelButtonText: '取消',
  });
  await batchRetryIndexTasks(failedSelectedTasks.value.map((task) => task.id));
  tableRef.value?.clearSelection();
  ElMessage.success('批量重试任务已提交');
  await fetchTasks();
}

async function handleRebuildAll() {
  await ElMessageBox.confirm('确认触发全量重建吗？该操作会重新构建索引，请谨慎操作。', '全量重建', {
    type: 'warning',
    confirmButtonText: '确认重建',
    cancelButtonText: '取消',
  });
  rebuildSubmitting.value = true;
  try {
    await rebuildAllIndexes();
    ElMessage.success('全量重建任务已提交');
    await fetchTasks();
  } finally {
    rebuildSubmitting.value = false;
  }
}

function showFailedReason(task: IndexTask) {
  void ElMessageBox.alert(task.errorMsg || '暂无失败原因，请查看后端索引任务日志。', '失败原因', {
    type: 'error',
    confirmButtonText: '知道了',
  });
}

function startAutoRefresh() {
  stopAutoRefresh();
  refreshTimer = window.setInterval(() => {
    if (globalThis.document.visibilityState === 'visible' && hasRunningTasks.value) {
      void fetchTasks({ silent: true });
    }
  }, 5000);
}

function stopAutoRefresh() {
  if (refreshTimer) {
    window.clearInterval(refreshTimer);
    refreshTimer = undefined;
  }
}

function handleVisibilityChange() {
  if (globalThis.document.visibilityState === 'visible' && hasRunningTasks.value) {
    void fetchTasks({ silent: true });
  }
}

onMounted(() => {
  readQueryFromRoute();
  void fetchTasks();
  startAutoRefresh();
  globalThis.document.addEventListener('visibilitychange', handleVisibilityChange);
});

onBeforeUnmount(() => {
  stopAutoRefresh();
  globalThis.document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>

<template>
  <section class="index-task-page">
    <div class="index-task-page__header">
      <div>
        <h2>索引治理</h2>
        <p>查看文档索引任务队列，处理失败任务，并触发全量重建。</p>
      </div>
      <div class="index-task-page__header-actions">
        <el-button :disabled="failedSelectedTasks.length === 0 || !canManageIndex" @click="handleBatchRetry">
          批量重试
        </el-button>
        <el-button
          type="primary"
          :loading="rebuildSubmitting"
          :disabled="!canManageIndex"
          @click="handleRebuildAll"
        >
          全量重建
        </el-button>
      </div>
    </div>

    <el-card shadow="never" class="index-task-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="文档名称">
              <el-input v-model.trim="query.keyword" clearable placeholder="请输入文档名称" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="任务状态">
              <el-select v-model="query.status" clearable placeholder="全部状态">
                <el-option
                  v-for="option in indexTaskStatusOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="任务类型">
              <el-select v-model="query.taskType" clearable placeholder="全部类型">
                <el-option
                  v-for="option in indexTaskTypeOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="12">
            <el-form-item label="任务时间">
              <el-date-picker
                v-model="dateRange"
                type="datetimerange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="12">
            <el-form-item class="index-task-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchTasks()">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never" class="index-task-page__table">
      <div class="index-task-page__status">
        <el-tag :type="hasRunningTasks ? 'primary' : 'info'">{{ autoRefreshText }}</el-tag>
      </div>

      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="records"
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column prop="documentTitle" label="文档标题" min-width="210" show-overflow-tooltip />
        <el-table-column label="任务类型" width="110">
          <template #default="{ row }">{{ getTaskTypeText(row.taskType) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <IndexTaskStatusTag :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="进度" min-width="150">
          <template #default="{ row }">
            <el-progress
              v-if="row.status === 'RUNNING'"
              :percentage="getProgress(row)"
              :stroke-width="8"
            />
            <span v-else>{{ getProgress(row) }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="retryCount" label="重试次数" width="100" />
        <el-table-column label="开始时间" width="170">
          <template #default="{ row }">{{ formatTime(row.startedAt || row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="完成时间" width="170">
          <template #default="{ row }">{{ formatTime(row.finishedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'FAILED'"
              link
              type="danger"
              @click="showFailedReason(row)"
            >
              失败原因
            </el-button>
            <el-button
              v-if="row.status === 'FAILED'"
              link
              type="primary"
              :disabled="!canManageIndex"
              @click="handleRetry(row)"
            >
              重试
            </el-button>
            <span v-if="row.status !== 'FAILED'" class="index-task-page__no-action">-</span>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无索引任务" />
        </template>
      </el-table>

      <div class="index-task-page__pagination">
        <span>已选择失败任务 {{ failedSelectedTasks.length }} 个</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchTasks()"
          @size-change="handleSearch"
        />
      </div>
    </el-card>
  </section>
</template>

<style scoped lang="scss">
.index-task-page {
  display: grid;
  gap: 14px;
}

.index-task-page__header {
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

.index-task-page__header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.index-task-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.index-task-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.index-task-page__status {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.index-task-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}

.index-task-page__no-action {
  color: #8a96a8;
}

@media (max-width: 760px) {
  .index-task-page__header,
  .index-task-page__pagination {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
