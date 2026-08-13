<script setup lang="ts">
import ThemeSwitcher from '@/components/layout/ThemeSwitcher.vue';
import LoginAccessForm from '@/views/login/components/LoginAccessForm.vue';

defineProps<{ submitting: boolean }>();
const emit = defineEmits<{ submit: [credentials: { username: string; password: string }] }>();
</script>

<template>
  <main class="small-login">
    <header class="small-login__topbar">
      <a class="small-login__logo" href="#"><span>知</span><strong>Knowy 知小助</strong></a>
      <ThemeSwitcher />
    </header>

    <section class="small-login__stage">
      <article class="small-login__story">
        <div class="small-login__badge">小团队的 AI 知识搭档</div>
        <h1>资料放进来，<br /><em>工作马上轻松起来</em></h1>
        <p>产品手册、客服话术、服务流程，都能像问同事一样直接问。上传即用，不需要复杂配置。</p>

        <div class="small-login__conversation">
          <div class="small-login__question"><span>你</span><p>专业版适合什么样的团队？</p></div>
          <div class="small-login__answer"><span>知</span><p>适合需要多人协作、统一客户话术，并希望接入 CRM 的成长团队。</p></div>
          <small>答案引用：产品版本说明 · 第 3 页</small>
        </div>

        <div class="small-login__steps">
          <span><b>01</b>上传资料</span><i></i><span><b>02</b>直接提问</span><i></i><span><b>03</b>复制使用</span>
        </div>
      </article>

      <aside class="small-login__access">
        <div class="small-login__form-shell">
          <LoginAccessForm
            variant="small"
            title="欢迎回来"
            summary="继续和知小助一起，把资料变成随时可用的答案。"
            account-label="账号"
            account-placeholder="手机号或邮箱"
            primary-action="开始工作"
            secondary-action="免费创建知识空间"
            footer="无需安装 · 数据仅属于你的团队 · 支持随时导出"
            :submitting="submitting"
            @submit="emit('submit', $event)"
          />
        </div>
      </aside>
    </section>
  </main>
</template>

<style scoped lang="scss">
.small-login {
  min-height: 100dvh;
  height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr;
  overflow-x: hidden;
  padding: clamp(14px, 2vw, 30px);
  background:
    radial-gradient(circle at 8% 18%, rgb(239 125 93 / 14%), transparent 28%),
    radial-gradient(circle at 90% 88%, rgb(113 102 232 / 12%), transparent 32%),
    #fbf7f2;
}

.small-login__topbar {
  width: min(100%, 1600px);
  min-height: 46px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin: 0 auto 12px;
}

.small-login__logo { display: inline-flex; align-items: center; gap: 10px; color: #30283a; }
.small-login__logo span { display: grid; width: 38px; height: 38px; place-items: center; border-radius: 13px 13px 5px 13px; background: linear-gradient(145deg, #ef7d5d, #7166e8); color: #fff; font-weight: 800; box-shadow: 0 9px 24px rgb(239 125 93 / 22%); }
.small-login__logo strong { font-size: 15px; }

.small-login__stage {
  width: min(100%, 1600px);
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.16fr) minmax(420px, .84fr);
  overflow: hidden;
  margin: 0 auto;
  border: 1px solid #eadfd8;
  border-radius: clamp(22px, 2vw, 34px);
  background: #fffdfb;
  box-shadow: 0 24px 70px rgb(74 55 68 / 12%);
}

.small-login__story {
  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  padding: clamp(46px, 6vw, 100px);
  background: linear-gradient(145deg, #ef7d5d 0%, #e96876 46%, #7665e7 100%);
  color: #fff;
}
.small-login__story::after { position: absolute; right: -20%; bottom: -42%; width: min(52vw, 720px); aspect-ratio: 1; border: 1px solid rgb(255 255 255 / 18%); border-radius: 50%; box-shadow: 0 0 0 66px rgb(255 255 255 / 5%), 0 0 0 132px rgb(255 255 255 / 3%); content: ''; }
.small-login__badge { position: relative; z-index: 1; width: fit-content; border: 1px solid rgb(255 255 255 / 24%); border-radius: 999px; padding: 7px 12px; background: rgb(255 255 255 / 10%); font-size: 12px; font-weight: 700; }
.small-login h1 { position: relative; z-index: 1; max-width: 740px; margin: 24px 0 18px; color: #fff; font-size: clamp(42px, 5.2vw, 82px); line-height: 1.02; letter-spacing: -.065em; }
.small-login h1 em { color: #fff6c9; font-style: normal; }
.small-login__story > p { position: relative; z-index: 1; max-width: 620px; margin: 0; color: rgb(255 255 255 / 80%); font-size: clamp(14px, 1.1vw, 17px); line-height: 1.9; }
.small-login__conversation { position: relative; z-index: 1; width: min(100%, 610px); display: grid; gap: 10px; margin-top: clamp(30px, 4vh, 54px); border: 1px solid rgb(255 255 255 / 22%); border-radius: 20px; padding: 18px; background: rgb(255 255 255 / 10%); backdrop-filter: blur(10px); }
.small-login__question, .small-login__answer { display: flex; align-items: flex-start; gap: 10px; }
.small-login__question span, .small-login__answer span { flex: 0 0 28px; display: grid; width: 28px; height: 28px; place-items: center; border-radius: 9px; background: rgb(255 255 255 / 18%); font-size: 11px; font-weight: 800; }
.small-login__answer span { background: #fff; color: #ef6f66; }
.small-login__conversation p { margin: 3px 0 0; font-size: 13px; line-height: 1.6; }
.small-login__conversation small { margin-left: 38px; color: rgb(255 255 255 / 66%); font-size: 10px; }
.small-login__steps { position: relative; z-index: 1; display: flex; align-items: center; gap: 13px; margin-top: 28px; color: rgb(255 255 255 / 78%); font-size: 11px; }
.small-login__steps span { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.small-login__steps b { color: #fff; }
.small-login__steps i { width: 30px; height: 1px; background: rgb(255 255 255 / 28%); }
.small-login__access { display: grid; min-width: 0; place-items: center; padding: clamp(36px, 5vw, 84px); background: #fffdfb; }
.small-login__form-shell { width: min(100%, 470px); }

@media (max-width: 1180px) {
  .small-login__stage { grid-template-columns: minmax(0, 1fr) minmax(380px, .9fr); }
  .small-login__story { padding: 48px; }
  .small-login h1 { font-size: clamp(42px, 5vw, 60px); }
  .small-login__steps i { width: 16px; }
}

@media (max-width: 900px) {
  .small-login { height: auto; padding: 14px; }
  .small-login__stage { min-height: auto; grid-template-columns: 1fr; }
  .small-login__story { min-height: 520px; padding: 48px; }
  .small-login__access { padding: 54px 40px; }
}

@media (max-width: 600px) {
  .small-login { padding: 10px; }
  .small-login__topbar { align-items: center; }
  .small-login__logo strong { display: none; }
  .small-login__stage { border-radius: 22px; }
  .small-login__story { min-height: auto; padding: 38px 24px 34px; }
  .small-login h1 { margin-top: 18px; font-size: clamp(38px, 12vw, 52px); }
  .small-login__story > p { font-size: 13px; }
  .small-login__conversation { margin-top: 26px; padding: 14px; }
  .small-login__steps { overflow-x: auto; padding-bottom: 3px; }
  .small-login__access { padding: 38px 22px 42px; }
}
</style>
