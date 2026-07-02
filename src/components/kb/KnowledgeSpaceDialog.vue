<script setup lang="ts">
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { computed, reactive, ref, watch } from 'vue';

import { createKnowledgeSpace, updateKnowledgeSpace } from '@/api/kb';
import type { KnowledgeSpace } from '@/types/kb';

const props = defineProps<{
  modelValue: boolean;
  space: KnowledgeSpace | null;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void;
  (event: 'success'): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const form = reactive({
  name: '',
  description: '',
  ownerId: '',
});

const rules: FormRules = {
  name: [{ required: true, message: '请输入知识库名称', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const title = computed(() => (props.space ? '编辑知识库' : '创建知识库'));

function resetForm() {
  form.name = '';
  form.description = '';
  form.ownerId = '';
  formRef.value?.clearValidate();
}

function fillForm(space: KnowledgeSpace | null) {
  if (!space) {
    resetForm();
    return;
  }

  form.name = space.name || '';
  form.description = space.description || '';
  form.ownerId = space.ownerId || '';
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) {
    return;
  }

  submitting.value = true;
  try {
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      ownerId: form.ownerId.trim() || undefined,
    };
    if (props.space) {
      await updateKnowledgeSpace(props.space.id, payload);
      ElMessage.success('知识库已更新');
    } else {
      await createKnowledgeSpace(payload);
      ElMessage.success('知识库已创建');
    }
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
      fillForm(props.space);
    } else {
      resetForm();
    }
  },
);
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="560px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
      <el-form-item label="知识库名称" prop="name">
        <el-input v-model.trim="form.name" placeholder="请输入知识库名称" />
      </el-form-item>
      <el-form-item label="负责人 ID">
        <el-input v-model.trim="form.ownerId" placeholder="可选，后续可替换为用户选择器" />
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model.trim="form.description" type="textarea" :rows="4" placeholder="请输入知识库描述" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
