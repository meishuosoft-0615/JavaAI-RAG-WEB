<script setup lang="ts">
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { computed, reactive, ref, watch } from 'vue';

import { createEvalCase } from '@/api/evaluation';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void;
  (event: 'success'): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const form = reactive({
  question: '',
  expectedAnswer: '',
  tags: '',
  enabled: true,
});

const rules: FormRules = {
  question: [{ required: true, message: '请输入评测问题', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

function splitTags(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function resetForm() {
  form.question = '';
  form.expectedAnswer = '';
  form.tags = '';
  form.enabled = true;
  formRef.value?.clearValidate();
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) {
    return;
  }

  submitting.value = true;
  try {
    await createEvalCase({
      question: form.question.trim(),
      expectedAnswer: form.expectedAnswer.trim() || undefined,
      tags: splitTags(form.tags),
      enabled: form.enabled,
    });
    ElMessage.success('评测用例已新增');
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
  <el-dialog v-model="visible" title="新增评测用例" width="620px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
      <el-form-item label="评测问题" prop="question">
        <el-input v-model.trim="form.question" type="textarea" :rows="3" placeholder="请输入用于评测的用户问题" />
      </el-form-item>
      <el-form-item label="期望答案">
        <el-input v-model.trim="form.expectedAnswer" type="textarea" :rows="3" placeholder="可选，用于人工对比" />
      </el-form-item>
      <el-form-item label="标签">
        <el-input v-model="form.tags" placeholder="多个标签用英文逗号分隔" />
      </el-form-item>
      <el-form-item label="启用">
        <el-switch v-model="form.enabled" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
