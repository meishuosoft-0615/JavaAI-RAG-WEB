<script setup lang="ts">
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { exportAuditLogs, listAuditLogs } from '@/api/audit';
import { auditLogTypeMap, auditLogTypeOptions, auditResultMap, auditResultOptions } from '@/constants/audit';
import type { AuditLog, AuditLogQuery, AuditLogType, AuditResult } from '@/types/audit';

const route = useRoute();
const router = useRouter();

const records = ref<AuditLog[]>([]);
const total = ref(0);
const loading = ref(false);
const exporting = ref(false);
const fetchError = ref('');
const permissionDenied = ref(false);
const dateRange = ref<[string, string] | []>([]);

const query = reactive<AuditLogQuery>({
  logType: '',
  action: '',
  username: '',
  resourceType: '',
  result: '',
  page: 1,
  pageSize: 10,
});

function readQueryFromRoute() {
  query.logType = typeof route.query.logType === 'string' ? (route.query.logType as AuditLogQuery['logType']) : '';
  query.action = typeof route.query.action === 'string' ? route.query.action : '';
  query.username = typeof route.query.username === 'string' ? route.query.username : '';
  query.resourceType = typeof route.query.resourceType === 'string' ? route.query.resourceType : '';
  query.result = typeof route.query.result === 'string' ? (route.query.result as AuditLogQuery['result']) : '';
  query.page = Number(route.query.page || 1);
  query.pageSize = Number(route.query.pageSize || 10);

  if (typeof route.query.createdFrom === 'string' && typeof route.query.createdTo === 'string') {
    dateRange.value = [route.query.createdFrom, route.query.createdTo];
  }
}

function syncQueryToRoute() {
  void router.replace({
    name: route.name || 'AuditLogList',
    query: {
      logType: query.logType || undefined,
      action: query.action || undefined,
      username: query.username || undefined,
      resourceType: query.resourceType || undefined,
      result: query.result || undefined,
      createdFrom: query.createdFrom || undefined,
      createdTo: query.createdTo || undefined,
      page: query.page === 1 ? undefined : String(query.page),
      pageSize: query.pageSize === 10 ? undefined : String(query.pageSize),
    },
  });
}

function updateDateQuery() {
  if (dateRange.value.length === 2) {
    query.createdFrom = dateRange.value[0];
    query.createdTo = dateRange.value[1];
    return;
  }

  query.createdFrom = undefined;
  query.createdTo = undefined;
}

function isForbidden(error: any) {
  return error?.response?.status === 403 || String(error?.code) === '403';
}

async function fetchLogs() {
  updateDateQuery();
  loading.value = true;
  fetchError.value = '';
  permissionDenied.value = false;
  try {
    const result = await listAuditLogs(query);
    records.value = result.records || [];
    total.value = result.total || 0;
    syncQueryToRoute();
  } catch (error: any) {
    records.value = [];
    total.value = 0;
    permissionDenied.value = isForbidden(error);
    fetchError.value = permissionDenied.value ? '没有权限访问审计日志' : error?.message || '审计日志加载失败';
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  void fetchLogs();
}

function handleReset() {
  query.logType = '';
  query.action = '';
  query.username = '';
  query.resourceType = '';
  query.result = '';
  dateRange.value = [];
  query.page = 1;
  void fetchLogs();
}

function formatTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-';
}

function getLogTypeMeta(logType: AuditLogType) {
  return auditLogTypeMap[logType];
}

function getResultMeta(result: AuditResult) {
  return auditResultMap[result];
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function handleExport() {
  updateDateQuery();
  exporting.value = true;
  try {
    const blob = await exportAuditLogs({
      logType: query.logType,
      action: query.action,
      username: query.username,
      resourceType: query.resourceType,
      result: query.result,
      createdFrom: query.createdFrom,
      createdTo: query.createdTo,
    });
    downloadBlob(blob, `audit-logs-${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
    ElMessage.success('审计日志已导出');
  } finally {
    exporting.value = false;
  }
}

onMounted(() => {
  readQueryFromRoute();
  void fetchLogs();
});
</script>

<template>
  <section class="audit-log-page">
    <div class="audit-log-page__header">
      <div>
        <h2>审计日志</h2>
        <p>查看问答、文档访问、后台操作和登录认证记录。</p>
      </div>
      <el-button type="primary" :loading="exporting" @click="handleExport">导出审计</el-button>
    </div>

    <el-card shadow="never" class="audit-log-page__filter">
      <el-form :model="query" label-width="86px">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="日志类型">
              <el-select v-model="query.logType" clearable placeholder="全部类型">
                <el-option
                  v-for="option in auditLogTypeOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="操作">
              <el-input v-model.trim="query.action" clearable placeholder="如 LOGIN / UPLOAD_DOCUMENT" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="用户">
              <el-input v-model.trim="query.username" clearable placeholder="用户名或姓名" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="资源类型">
              <el-input v-model.trim="query.resourceType" clearable placeholder="DOCUMENT / SPACE / CHAT" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="结果">
              <el-select v-model="query.result" clearable placeholder="全部结果">
                <el-option
                  v-for="option in auditResultOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="dateRange"
                type="datetimerange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24">
            <el-form-item class="audit-log-page__actions">
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-alert v-if="fetchError" :title="fetchError" type="error" show-icon :closable="false">
      <template #default>
        <el-button v-if="!permissionDenied" size="small" @click="fetchLogs">重试</el-button>
      </template>
    </el-alert>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="records" row-key="id">
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getLogTypeMeta(row.logType).type">{{ getLogTypeMeta(row.logType).text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作" min-width="160" show-overflow-tooltip />
        <el-table-column label="用户" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.realName || row.username }}</template>
        </el-table-column>
        <el-table-column prop="resourceType" label="资源类型" width="120" />
        <el-table-column prop="resourceName" label="资源名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="requestUri" label="请求路径" min-width="220" show-overflow-tooltip />
        <el-table-column prop="clientIp" label="客户端 IP" width="130" />
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="getResultMeta(row.result).type">{{ getResultMeta(row.result).text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="errorMsg" label="错误信息" min-width="180" show-overflow-tooltip />
        <el-table-column label="时间" width="180">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无审计日志" />
        </template>
      </el-table>

      <div class="audit-log-page__pagination">
        <span>共 {{ total }} 条审计记录</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50]"
          @current-change="fetchLogs"
          @size-change="handleSearch"
        />
      </div>
    </el-card>
  </section>
</template>

<style scoped lang="scss">
.audit-log-page {
  display: grid;
  gap: 14px;
}

.audit-log-page__header {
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

.audit-log-page__filter :deep(.el-form-item) {
  margin-bottom: 12px;
}

.audit-log-page__actions {
  :deep(.el-form-item__content) {
    justify-content: flex-end;
  }
}

.audit-log-page__pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: #63718a;
}

@media (max-width: 760px) {
  .audit-log-page__header,
  .audit-log-page__pagination {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
