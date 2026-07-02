<script setup lang="ts">
import { ElMessage, type FormInstance } from 'element-plus';
import { computed, reactive, ref, watch } from 'vue';

import { getDocumentPermission, updateDocumentPermission } from '@/api/document';
import type { KbDocument } from '@/types/document';

const props = defineProps<{
  modelValue: boolean;
  document: KbDocument | null;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void;
  (event: 'success'): void;
}>();

const formRef = ref<FormInstance>();
const loading = ref(false);
const submitting = ref(false);
const form = reactive({
  departmentIds: '',
  roleIds: '',
  userIds: '',
});

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

function splitTextIds(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinIds(value?: string[]) {
  return value?.join(',') || '';
}

async function fetchPermission() {
  if (!props.document) {
    return;
  }

  loading.value = true;
  try {
    const permission = await getDocumentPermission(props.document.id);
    form.departmentIds = joinIds(permission.departmentIds);
    form.roleIds = joinIds(permission.roleIds);
    form.userIds = joinIds(permission.userIds);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  if (!props.document) {
    return;
  }

  submitting.value = true;
  try {
    await updateDocumentPermission(props.document.id, {
      departmentIds: splitTextIds(form.departmentIds),
      roleIds: splitTextIds(form.roleIds),
      userIds: splitTextIds(form.userIds),
    });
    ElMessage.success('权限配置已保存');
    emit('success');
    visible.value = false;
  } finally {
    submitting.value = false;
  }
}

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      void fetchPermission();
    } else {
      form.departmentIds = '';
      form.roleIds = '';
      form.userIds = '';
      formRef.value?.clearValidate();
    }
  },
);
</script>

<template>
  <el-drawer v-model="visible" title="文档权限配置" size="420px" destroy-on-close>
    <el-skeleton v-if="loading" :rows="5" animated />
    <el-form v-else ref="formRef" :model="form" label-position="top">
      <el-alert
        v-if="document"
        :title="document.title"
        type="info"
        show-icon
        :closable="false"
        class="permission-document"
      />
      <el-form-item label="可访问部门">
        <el-input v-model="form.departmentIds" placeholder="多个部门 ID 用英文逗号分隔" />
      </el-form-item>
      <el-form-item label="可访问角色">
        <el-input v-model="form.roleIds" placeholder="多个角色 ID 用英文逗号分隔" />
      </el-form-item>
      <el-form-item label="可访问用户">
        <el-input v-model="form.userIds" placeholder="多个用户 ID 用英文逗号分隔" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
    </template>
  </el-drawer>
</template>

<style scoped lang="scss">
.permission-document {
  margin-bottom: 16px;
}
</style>
