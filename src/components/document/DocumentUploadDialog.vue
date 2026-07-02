<script setup lang="ts">
import { ElMessage, type FormInstance, type FormRules, type UploadFile, type UploadUserFile } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { computed, reactive, ref, watch } from 'vue';

import { uploadDocument } from '@/api/document';
import { documentFileTypes } from '@/constants/document';

const props = defineProps<{
  modelValue: boolean;
  spaceId: string;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void;
  (event: 'success'): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const uploadFiles = ref<UploadUserFile[]>([]);

const form = reactive({
  title: '',
  autoBuildIndex: true,
  departmentIds: '',
  roleIds: '',
});

const rules: FormRules = {
  title: [{ required: true, message: '请输入文档标题', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

function resetForm() {
  form.title = '';
  form.autoBuildIndex = true;
  form.departmentIds = '';
  form.roleIds = '';
  uploadFiles.value = [];
  formRef.value?.clearValidate();
}

function getFileExtension(fileName: string) {
  return fileName.split('.').pop()?.toUpperCase() || '';
}

function validateFile(file?: File) {
  if (!file) {
    ElMessage.error('请选择要上传的文件');
    return false;
  }

  const extension = getFileExtension(file.name);
  if (!documentFileTypes.includes(extension)) {
    ElMessage.error('仅支持 PDF、DOCX、MD、TXT 文件');
    return false;
  }

  if (file.size > 50 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 50MB');
    return false;
  }

  return true;
}

function handleFileChange(file: UploadFile) {
  uploadFiles.value = [file];
  if (!form.title && file.name) {
    form.title = file.name.replace(/\.[^.]+$/, '');
  }
}

function splitTextIds(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

async function handleSubmit() {
  if (!props.spaceId) {
    ElMessage.error('请先选择知识库');
    return;
  }

  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) {
    return;
  }

  const file = uploadFiles.value[0]?.raw;
  if (!file || !validateFile(file)) {
    return;
  }

  const formData = new FormData();
  formData.append('title', form.title.trim());
  formData.append('file', file);
  formData.append('autoBuildIndex', String(form.autoBuildIndex));
  formData.append('departmentIds', JSON.stringify(splitTextIds(form.departmentIds)));
  formData.append('roleIds', JSON.stringify(splitTextIds(form.roleIds)));

  submitting.value = true;
  try {
    await uploadDocument(props.spaceId, formData);
    ElMessage.success('上传成功');
    emit('success');
    visible.value = false;
  } finally {
    submitting.value = false;
  }
}

watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      resetForm();
    }
  },
);
</script>

<template>
  <el-dialog v-model="visible" title="上传文档" width="560px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
      <el-form-item label="文档标题" prop="title">
        <el-input v-model.trim="form.title" placeholder="请输入文档标题" />
      </el-form-item>
      <el-form-item label="文档文件" required>
        <el-upload
          v-model:file-list="uploadFiles"
          drag
          :auto-upload="false"
          :limit="1"
          :on-change="handleFileChange"
          accept=".pdf,.docx,.md,.txt"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">拖拽文件到此处，或点击选择</div>
          <template #tip>
            <div class="el-upload__tip">支持 PDF、DOCX、MD、TXT，单文件不超过 50MB</div>
          </template>
        </el-upload>
      </el-form-item>
      <el-form-item label="自动构建索引">
        <el-switch v-model="form.autoBuildIndex" />
      </el-form-item>
      <el-form-item label="可访问部门">
        <el-input v-model="form.departmentIds" placeholder="多个部门 ID 用英文逗号分隔" />
      </el-form-item>
      <el-form-item label="可访问角色">
        <el-input v-model="form.roleIds" placeholder="多个角色 ID 用英文逗号分隔" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">上传</el-button>
    </template>
  </el-dialog>
</template>
