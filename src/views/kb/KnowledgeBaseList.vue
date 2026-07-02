<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { listKnowledgeSpaces, updateKnowledgeSpaceStatus } from '@/api/kb';
import KnowledgeSpaceDialog from '@/components/kb/KnowledgeSpaceDialog.vue';
import { knowledgeSpaceStatusMap, knowledgeSpaceStatusOptions } from '@/constants/kb';
import type { KnowledgeSpace, KnowledgeSpaceQuery, KnowledgeSpaceStatus } from '@/types/kb';
import { hasPermission } from '@/utils/permission';

const route = useRoute();
const router = useRouter();

const records = ref<KnowledgeSpace[]>([]);
const total = ref(0);
const loading = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);
const dialogVisible = ref(false);
const currentSpace = ref<KnowledgeSpace | null>(null);

const query = reactive<KnowledgeSpaceQuery>({
  keyword: '',
  status: '',
  ownerName: '',
  page: 1,
  pageSize: 10,
});

const canManageKb = computed(() => hasPermission('kb:manage'));

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.status = typeof route.query.status === 'string' ? (route.query.status as KnowledgeSpaceQuery['status']) : '';
  query.ownerName = typeof route.query.ownerName === 'string' ? route.query.ownerName : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'KnowledgeBaseList',
    query: {
      keyword: query.keyword || undefined,
      status: query.status || undefined,
      ownerName: query.ownerName || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchSpaces() {
  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listKnowledgeSpaces(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问知识库管理' : error?.message || '知识库列表加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchSpaces();
}

function handleReset() {
  query.keyword = '';
  query.status = '';
  query.ownerName = '';
  query.page = 1;
  void fetchSpaces();
}

function openCreateDialog() {
  currentSpace.value = null;
  dialogVisible.value = true;
}

function openEditDialog(space: KnowledgeSpace) {
  currentSpace.value = space;
  dialogVisible.value = true;
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function getStatusMeta(status?: KnowledgeSpaceStatus) {
  return knowledgeSpaceStatusMap[status || 'DISABLED'];
}

async function handleToggleStatus(space: KnowledgeSpace) {
  const nextStatus: KnowledgeSpaceStatus = space.status === 'ENABLED' ? 'DISABLED' : 'ENABLED';
  await ElMessageBox.confirm(
    `确认${nextStatus === 'ENABLED' ? '启用' : '停用'}“${space.name}”吗？`,
    '状态变更',
    {
      type: 'warning',
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    },
  );
  await updateKnowledgeSpaceStatus(space.id, nextStatus);
  ElMessage.success('状态已更新');
  await fetchSpaces();
}

function goDocuments(space: KnowledgeSpace) {
  void router.push({ name: 'SpaceDocumentList', params: { spaceId: space.id } });
}

onMounted(() => {
  readQueryFromRoute();
  void fetchSpaces();
});
</script>

<template>
  <section class="kb-list-page">
    <div class="kb-list-page__header">
      <div>
        <h2>知识库管理</h2>
        <p>维护知识库空间、负责人和启停状态，并进入对应文档管理。</p>
      </div>
      <el-button type="primary" :disabled="!canManageKb" @click="openCreateDialog">创建知识库</el-button>
    </div>

    <el-card shadow="never" class="kb-list-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="关键字">
              <el-input v-model.trim="query.keyword" clearable placeholder="名称或描述" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="状态">
              <el-select v-model="query.status" clearable placeholder="全部状态">
                <el-option
                  v-for="option in knowledgeSpaceStatusOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="负责人">
              <el-input v-model.trim="query.ownerName" clearable placeholder="负责人名称" />
            </el-form-item>
          </el-col>
          <el-col :xs="24">
            <el-form-item class="kb-list-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchSpaces">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="records" row-key="id">
        <el-table-column prop="name" label="知识库名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
        <el-table-column prop="documentCount" label="文档数" width="90" />
        <el-table-column prop="chunkCount" label="切片数" width="90" />
        <el-table-column prop="ownerName" label="负责人" width="120" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusMeta(row.status).type">{{ getStatusMeta(row.status).text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatTime(row.updatedAt || row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="goDocuments(row)">文档</el-button>
            <el-button link type="primary" :disabled="!canManageKb" @click="openEditDialog(row)">编辑</el-button>
            <el-button link :type="row.status === 'ENABLED' ? 'warning' : 'success'" :disabled="!canManageKb" @click="handleToggleStatus(row)">
              {{ row.status === 'ENABLED' ? '停用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无知识库" />
        </template>
      </el-table>

      <div class="kb-list-page__pagination">
        <span>共 {{ total }} 个知识库</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchSpaces"
          @size-change="handleSearch"
        />
      </div>
    </el-card>

    <KnowledgeSpaceDialog v-model="dialogVisible" :space="currentSpace" @success="fetchSpaces" />
  </section>
</template>

<style scoped lang="scss">
.kb-list-page {
  display: grid;
  gap: 14px;
}

.kb-list-page__header {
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

.kb-list-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.kb-list-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.kb-list-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}

@media (max-width: 760px) {
  .kb-list-page__header,
  .kb-list-page__pagination {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
