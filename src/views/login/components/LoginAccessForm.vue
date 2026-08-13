<script setup lang="ts">
import { Lock, User } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { reactive, ref } from 'vue';

type Credentials = { username: string; password: string };

const props = withDefaults(defineProps<{
  variant: 'small' | 'growth' | 'enterprise';
  title: string;
  summary: string;
  accountLabel: string;
  accountPlaceholder: string;
  primaryAction: string;
  secondaryAction: string;
  footer: string;
  submitting?: boolean;
  organization?: string;
}>(), {
  submitting: false,
  organization: '',
});

const emit = defineEmits<{ submit: [credentials: Credentials] }>();
const formRef = ref<FormInstance>();
const form = reactive<Credentials>({ username: '', password: '' });
const rules: FormRules<Credentials> = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function submit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  emit('submit', { username: form.username.trim(), password: form.password });
}
</script>

<template>
  <el-form ref="formRef" :model="form" :rules="rules" class="access-form" :class="`access-form--${props.variant}`" @submit.prevent="submit">
    <p class="access-form__eyebrow">WELCOME BACK</p>
    <h2>{{ props.title }}</h2>
    <p class="access-form__summary">{{ props.summary }}</p>

    <div v-if="props.organization" class="access-form__organization">
      <span><small>当前组织</small><strong>{{ props.organization }}</strong></span>
      <button type="button">切换组织</button>
    </div>

    <label>{{ props.accountLabel }}</label>
    <el-form-item prop="username">
      <el-input v-model.trim="form.username" :prefix-icon="User" :placeholder="props.accountPlaceholder" clearable size="large" />
    </el-form-item>

    <label>登录密码</label>
    <el-form-item prop="password">
      <el-input v-model="form.password" :prefix-icon="Lock" placeholder="请输入密码" show-password type="password" size="large" @keyup.enter="submit" />
    </el-form-item>

    <div class="access-form__options">
      <label class="access-form__remember"><input type="checkbox" /> <span>记住登录状态</span></label>
      <button type="button">忘记密码？</button>
    </div>

    <el-button class="access-form__primary" type="primary" :loading="props.submitting" @click="submit">{{ props.primaryAction }}</el-button>
    <el-button class="access-form__secondary" plain>{{ props.secondaryAction }}</el-button>
    <p class="access-form__footer">{{ props.footer }}</p>
  </el-form>
</template>

<style scoped lang="scss">
.access-form {
  width: min(100%, 460px);
  margin: auto;

  &__eyebrow {
    margin: 0 0 10px;
    color: var(--ui-brand);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .16em;
  }

  h2 {
    margin: 0;
    color: var(--ui-text);
    font-size: clamp(28px, 2.4vw, 38px);
    letter-spacing: -.04em;
  }

  &__summary {
    margin: 10px 0 28px;
    color: var(--ui-muted);
    font-size: 14px;
    line-height: 1.7;
  }

  > label {
    display: block;
    margin: 0 0 8px;
    color: var(--ui-text);
    font-size: 13px;
    font-weight: 700;
  }

  :deep(.el-form-item) { margin-bottom: 22px; }
  :deep(.el-form-item__error) { padding-top: 5px; }
  :deep(.el-input__wrapper) {
    min-height: 52px;
    border-radius: 13px;
    padding-inline: 15px;
    box-shadow: 0 0 0 1px var(--ui-border) inset;
  }

  &__organization {
    display: flex;
    min-height: 62px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    border: 1px solid var(--ui-border);
    border-radius: 14px;
    padding: 10px 14px;
    background: var(--ui-surface-muted);

    small, strong { display: block; }
    small { margin-bottom: 4px; color: var(--ui-muted); font-size: 10px; }
    strong { color: var(--ui-text); font-size: 13px; }
    button { border: 0; background: transparent; color: var(--ui-brand); cursor: pointer; font-size: 12px; font-weight: 700; }
  }

  &__options {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: -2px 0 20px;
    color: var(--ui-muted);
    font-size: 12px;

    button { border: 0; background: transparent; color: var(--ui-brand); cursor: pointer; font-size: inherit; }
  }

  &__remember { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
  &__remember input { width: 15px; height: 15px; accent-color: var(--ui-brand); }

  &__primary,
  &__secondary {
    width: 100%;
    min-height: 50px;
    margin: 0;
    border-radius: 13px;
    font-size: 14px;
  }

  &__secondary { margin-top: 11px; border-color: var(--ui-border); color: var(--ui-text); background: transparent; }
  &__footer { margin: 22px auto 0; color: var(--ui-muted); font-size: 11px; line-height: 1.7; text-align: center; }
}

.access-form--enterprise :deep(.el-input__wrapper) { background: rgb(255 255 255 / 3%); }

@media (max-width: 600px) {
  .access-form {
    h2 { font-size: 28px; }
    &__summary { margin-bottom: 22px; }
    :deep(.el-input__wrapper) { min-height: 48px; }
  }
}
</style>
