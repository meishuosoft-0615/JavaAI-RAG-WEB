<script setup lang="ts">
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { listBadcases, updateBadcase } from '@/api/evaluation';
import BadcaseReasonTag from '@/components/evaluation/BadcaseReasonTag.vue';
import { badcaseReasonOptions, badcaseStatusMap, badcaseStatusOptions } from '@/constants/evaluation';
import type { Badcase, BadcaseQuery, BadcaseReason, BadcaseStatus } from '@/types/evaluation';
import { hasPermission } from '@/utils/permission';

const route = useRoute();
const router = useRouter();

const records = ref<Badcase[]>([]);
const total = ref(0);
const loading = ref(false);
const submittingId = ref('');
const fetchError = ref('');
const permissionDenied = ref(false);

const query = reactive<BadcaseQuery>({
  keyword: '',
  reason: '',
  status: '',
  page: 1,
  pageSize: 10,
});

const canManageEval = computed(() => hasPermission('eval:manage'));

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.reason = typeof route.query.reason === 'string' ? (route.query.reason as BadcaseQuery['reason']) : '';
  query.status = typeof route.query.status === 'string' ? (route.query.status as BadcaseQuery['status']) : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'BadcaseList',
    query: {
      keyword: query.keyword || undefined,
      reason: query.reason || undefined,
      status: query.status || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchBadcases() {
  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listBadcases(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问 badcase' : error?.message || 'badcase 加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchBadcases();
}

function handleReset() {
  query.keyword = '';
  query.reason = '';
  query.status = '';
  query.page = 1;
  void fetchBadcases();
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function getBadcaseStatusMeta(status: BadcaseStatus) {
  return badcaseStatusMap[status];
}

async function handleReasonChange(row: Badcase, reason: BadcaseReason) {
  submittingId.value = row.id;
  try {
    await updateBadcase({ badcaseId: row.id, reason });
    ElMessage.success('原因已标注');
    await fetchBadcases();
  } finally {
    submittingId.value = '';
  }
}

async function markFixed(row: Badcase) {
  submittingId.value = row.id;
  try {
    await updateBadcase({ badcaseId: row.id, status: 'FIXED' });
    ElMessage.success('已标记修复');
    await fetchBadcases();
  } finally {
    submittingId.value = '';
  }
}

onMounted(() => {
  readQueryFromRoute();
  void fetchBadcases();
});
</script>

<template>
  <section class="badcase-page">
    <div class="badcase-page__header">
      <div>
        <h2>Badcase 管理</h2>
        <p>标注问答失败原因，跟踪修复状态，推动知识库和检索策略优化。</p>
      </div>
      <el-button type="primary" @click="$router.push({ name: 'EvalCaseList' })">评测用例</el-button>
    </div>

    <el-card shadow="never" class="badcase-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="关键字">
              <el-input v-model.trim="query.keyword" clearable placeholder="问题或答案" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="原因">
              <el-select v-model="query.reason" clearable placeholder="全部原因">
                <el-option
                  v-for="option in badcaseReasonOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="状态">
              <el-select v-model="query.status" clearable placeholder="全部状态">
                <el-option
                  v-for="option in badcaseStatusOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24">
            <el-form-item class="badcase-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchBadcases">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="records" row-key="id">
        <el-table-column prop="question" label="问题" min-width="220" show-overflow-tooltip />
        <el-table-column prop="answer" label="模型答案" min-width="240" show-overflow-tooltip />
        <el-table-column prop="citationSummary" label="引用摘要" min-width="200" show-overflow-tooltip />
        <el-table-column label="原因" width="170">
          <template #default="{ row }">
            <el-select
              v-if="canManageEval"
              :model-value="row.reason"
              size="small"
              placeholder="标注原因"
              :loading="submittingId === row.id"
              @update:model-value="handleReasonChange(row, $event)"
            >
              <el-option
                v-for="option in badcaseReasonOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <BadcaseReasonTag v-else :reason="row.reason" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="getBadcaseStatusMeta(row.status).type">{{ getBadcaseStatusMeta(row.status).text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :disabled="!canManageEval || row.status === 'FIXED'"
              :loading="submittingId === row.id"
              @click="markFixed(row)"
            >
              标记修复
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无 badcase" />
        </template>
      </el-table>

      <div class="badcase-page__pagination">
        <span>共 {{ total }} 条 badcase</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchBadcases"
          @size-change="handleSearch"
        />
      </div>
    </el-card>
  </section>
</template>

<style scoped lang="scss">
.badcase-page {
  display: grid;
  gap: 14px;
}

.badcase-page__header {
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

.badcase-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.badcase-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.badcase-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}
</style>
