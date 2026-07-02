<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { buildDocumentIndex, deleteDocument, listDocuments } from '@/api/document';
import { listAvailableSpaces } from '@/api/kb';
import { documentFileTypes, documentStatusOptions } from '@/constants/document';
import DocumentPermissionDrawer from '@/components/document/DocumentPermissionDrawer.vue';
import DocumentStatusTag from '@/components/document/DocumentStatusTag.vue';
import DocumentUploadDialog from '@/components/document/DocumentUploadDialog.vue';
import type { DocumentQuery, KbDocument } from '@/types/document';
import type { KnowledgeSpace } from '@/types/kb';
import { hasPermission } from '@/utils/permission';

const route = useRoute();
const router = useRouter();

const spaces = ref<KnowledgeSpace[]>([]);
const records = ref<KbDocument[]>([]);
const total = ref(0);
const loading = ref(false);
const spacesLoading = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);
const uploadVisible = ref(false);
const permissionVisible = ref(false);
const currentDocument = ref<KbDocument | null>(null);
const currentSpaceId = ref('');

const query = reactive<Omit<DocumentQuery, 'spaceId'>>({
  keyword: '',
  fileType: '',
  status: '',
  createdByName: '',
  page: 1,
  pageSize: 10,
});

const canManageDocument = computed(() => hasPermission('document:manage'));
const selectedSpace = computed(() => spaces.value.find((space) => space.id === currentSpaceId.value));
const hasSelectedSpace = computed(() => Boolean(currentSpaceId.value));

function readQueryFromRoute() {
  query.keyword = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  query.fileType = typeof route.query.fileType === 'string' ? route.query.fileType : '';
  query.status = typeof route.query.status === 'string' ? (route.query.status as DocumentQuery['status']) : '';
  query.createdByName = typeof route.query.createdByName === 'string' ? route.query.createdByName : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);
  currentSpaceId.value =
    typeof route.params.spaceId === 'string'
      ? route.params.spaceId
      : typeof route.query.spaceId === 'string'
        ? route.query.spaceId
        : '';
}

function syncQueryToRoute() {
  const routeName = route.name || 'DocumentList';
  void router.replace({
    name: routeName,
    params: route.params,
    query: {
      spaceId: currentSpaceId.value || undefined,
      keyword: query.keyword || undefined,
      fileType: query.fileType || undefined,
      status: query.status || undefined,
      createdByName: query.createdByName || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchSpaces() {
  spacesLoading.value = true;
  try {
    spaces.value = await listAvailableSpaces();
    if (!currentSpaceId.value && spaces.value.length > 0) {
      currentSpaceId.value = spaces.value[0].id;
    }
  } finally {
    spacesLoading.value = false;
  }
}

async function fetchDocuments() {
  if (!currentSpaceId.value) {
    records.value = [];
    total.value = 0;
    return;
  }

  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listDocuments({
      ...query,
      spaceId: currentSpaceId.value,
    });
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问该知识库文档' : error?.message || '文档列表加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchDocuments();
}

function handleReset() {
  query.keyword = '';
  query.fileType = '';
  query.status = '';
  query.createdByName = '';
  query.page = 1;
  void fetchDocuments();
}

function handleSpaceChange(spaceId: string) {
  currentSpaceId.value = spaceId;
  query.page = 1;
  void fetchDocuments();
}

function formatTime(value: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
}

function formatFileSize(value?: number) {
  if (!value) {
    return '-';
  }
  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

async function handleBuildIndex(document: KbDocument) {
  await ElMessageBox.confirm(`确认重新构建“${document.title}”的索引吗？`, '构建索引', {
    type: 'warning',
    confirmButtonText: '构建',
    cancelButtonText: '取消',
  });
  await buildDocumentIndex(document.id);
  ElMessage.success('索引任务已提交');
  await fetchDocuments();
}

async function handleDelete(document: KbDocument) {
  await ElMessageBox.confirm(`确认删除“${document.title}”吗？删除后不可恢复。`, '删除文档', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消',
  });
  await deleteDocument(document.id);
  ElMessage.success('文档已删除');
  await fetchDocuments();
}

function showFailedReason(document: KbDocument) {
  void ElMessageBox.alert(document.errorMsg || '暂无失败原因，请查看后端索引任务日志。', '失败原因', {
    type: 'error',
    confirmButtonText: '知道了',
  });
}

function openPermission(document: KbDocument) {
  currentDocument.value = document;
  permissionVisible.value = true;
}

onMounted(async () => {
  readQueryFromRoute();
  await fetchSpaces();
  await fetchDocuments();
});
</script>

<template>
  <section class="document-list-page">
    <div class="document-list-page__header">
      <div>
        <h2>文档管理</h2>
        <p>上传企业文档，查看解析索引状态，并管理文档访问权限。</p>
      </div>
      <el-button
        type="primary"
        :disabled="!hasSelectedSpace || !canManageDocument"
        @click="uploadVisible = true"
      >
        上传文档
      </el-button>
    </div>

    <el-card shadow="never" class="document-list-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="知识库">
              <el-select
                :model-value="currentSpaceId"
                :loading="spacesLoading"
                placeholder="请选择知识库"
                filterable
                @update:model-value="handleSpaceChange"
              >
                <el-option v-for="space in spaces" :key="space.id" :label="space.name" :value="space.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="文档名称">
              <el-input v-model.trim="query.keyword" clearable placeholder="标题或文件名" @keyup.enter="handleSearch" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="文件类型">
              <el-select v-model="query.fileType" clearable placeholder="全部类型">
                <el-option v-for="type in documentFileTypes" :key="type" :label="type" :value="type" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="索引状态">
              <el-select v-model="query.status" clearable placeholder="全部状态">
                <el-option
                  v-for="option in documentStatusOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="上传人">
              <el-input v-model.trim="query.createdByName" clearable placeholder="上传人名称" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item class="document-list-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert
      v-if="!spacesLoading && spaces.length === 0"
      title="当前账号暂无可管理的知识库"
      type="warning"
      show-icon
      :closable="false"
    />
    <el-alert v-else-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchDocuments">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never" class="document-list-page__table">
      <el-table v-loading="loading" :data="records" row-key="id">
        <el-table-column prop="title" label="文档标题" min-width="190" show-overflow-tooltip />
        <el-table-column prop="fileName" label="文件名" min-width="190" show-overflow-tooltip />
        <el-table-column prop="fileType" label="类型" width="90" />
        <el-table-column label="大小" width="110">
          <template #default="{ row }">{{ formatFileSize(row.fileSize) }}</template>
        </el-table-column>
        <el-table-column label="版本" width="80">
          <template #default="{ row }">v{{ row.version }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <DocumentStatusTag :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="chunkCount" label="切片数" width="90" />
        <el-table-column prop="createdByName" label="上传人" width="120" show-overflow-tooltip />
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="!canManageDocument" @click="handleBuildIndex(row)">
              构建索引
            </el-button>
            <el-button v-if="row.status === 'FAILED'" link type="danger" @click="showFailedReason(row)">
              失败原因
            </el-button>
            <el-button link type="primary" :disabled="!canManageDocument" @click="openPermission(row)">
              权限
            </el-button>
            <el-button link type="danger" :disabled="!canManageDocument" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty :description="hasSelectedSpace ? '暂无文档' : '请选择知识库'" />
        </template>
      </el-table>

      <div class="document-list-page__pagination">
        <span v-if="selectedSpace">当前知识库：{{ selectedSpace.name }}</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchDocuments"
          @size-change="handleSearch"
        />
      </div>
    </el-card>

    <DocumentUploadDialog v-model="uploadVisible" :space-id="currentSpaceId" @success="fetchDocuments" />
    <DocumentPermissionDrawer v-model="permissionVisible" :document="currentDocument" @success="fetchDocuments" />
  </section>
</template>

<style scoped lang="scss">
.document-list-page {
  display: grid;
  gap: 14px;
}

.document-list-page__header {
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

.document-list-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.document-list-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.document-list-page__table {
  overflow: hidden;
}

.document-list-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}

@media (max-width: 760px) {
  .document-list-page__header,
  .document-list-page__pagination {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
