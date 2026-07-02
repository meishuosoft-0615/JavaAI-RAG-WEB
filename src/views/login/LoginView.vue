<script setup lang="ts">
import { Lock, User } from '@element-plus/icons-vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { login } from '@/api/auth';
import { useAuthStore } from '@/stores/auth';
import type { LoginPayload } from '@/types/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const DEFAULT_TENANT_CODE = 'demo';

const form = reactive<LoginPayload>({
  tenantCode: DEFAULT_TENANT_CODE,
  username: '',
  password: '',
});

const rules: FormRules<LoginPayload> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

function getRedirectPath() {
  const redirect = route.query.redirect;
  if (typeof redirect !== 'string' || !redirect.startsWith('/') || redirect.startsWith('/login')) {
    return '/chat';
  }

  return redirect;
}

async function handleSubmit() {
  const formEl = formRef.value;
  if (!formEl) {
    return;
  }

  const valid = await formEl.validate().catch(() => false);
  if (!valid) {
    return;
  }

  submitting.value = true;
  try {
    const result = await login({
      tenantCode: DEFAULT_TENANT_CODE,
      username: form.username.trim(),
      password: form.password,
    });

    authStore.setToken(result.token);
    if (result.userInfo) {
      authStore.setUserInfo(result.userInfo);
    } else {
      void authStore.fetchCurrentUser().catch(() => undefined);
    }

    ElMessage.success('登录成功');
    await router.replace(getRedirectPath());
  } catch (error) {
    if (error instanceof Error) {
      ElMessage.error(error.message);
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-panel__brand">
        <p>Enterprise RAG</p>
        <h1>企业 RAG 智能知识库平台</h1>
        <span>权限安全、引用可追溯、治理可闭环</span>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" class="login-form" size="large" @submit.prevent>
        <h2>账号登录</h2>
        <el-form-item prop="username">
          <el-input v-model.trim="form.username" :prefix-icon="User" placeholder="用户名" clearable />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            :prefix-icon="Lock"
            placeholder="密码"
            show-password
            type="password"
            @keyup.enter="handleSubmit"
          />
        </el-form-item>
        <el-button class="login-form__submit" type="primary" :loading="submitting" @click="handleSubmit">
          登录
        </el-button>
      </el-form>
    </section>
  </main>
</template>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px;
  background:
    linear-gradient(135deg, rgb(31 111 235 / 10%), transparent 42%),
    #f4f7fb;
}

.login-panel {
  display: grid;
  width: min(920px, 100%);
  grid-template-columns: 1fr 380px;
  overflow: hidden;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 20px 48px rgb(20 38 72 / 12%);

  &__brand {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 430px;
    padding: 48px;
    background: #172033;
    color: #ffffff;

    p {
      margin: 0 0 14px;
      color: #8ab4ff;
      font-size: 14px;
      font-weight: 700;
    }

    h1 {
      margin: 0;
      font-size: 34px;
      line-height: 1.25;
    }

    span {
      margin-top: 18px;
      color: #c8d3e4;
      line-height: 1.8;
    }
  }
}

.login-form {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 40px;

  h2 {
    margin: 0 0 28px;
    color: #172033;
    font-size: 24px;
  }

  &__submit {
    width: 100%;
    margin-top: 6px;
  }
}

@media (max-width: 760px) {
  .login-page {
    padding: 20px;
  }

  .login-panel {
    grid-template-columns: 1fr;

    &__brand {
      min-height: auto;
      padding: 28px;

      h1 {
        font-size: 26px;
      }
    }
  }

  .login-form {
    padding: 28px;
  }
}
</style>
