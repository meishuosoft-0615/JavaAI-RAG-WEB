<script setup lang="ts">
import ThemeSwitcher from '@/components/layout/ThemeSwitcher.vue';
import LoginAccessForm from '@/views/login/components/LoginAccessForm.vue';

defineProps<{ submitting: boolean }>();
const emit = defineEmits<{ submit: [credentials: { username: string; password: string }] }>();
</script>

<template>
  <main class="enterprise-login">
    <header class="enterprise-login__topbar">
      <div class="enterprise-login__identity"><span>NX</span><strong>NEXUS KNOWLEDGE</strong><i>ENTERPRISE</i></div>
      <div class="enterprise-login__status"><span><b></b>安全连接正常</span><ThemeSwitcher /></div>
    </header>

    <section class="enterprise-login__stage">
      <article class="enterprise-login__command">
        <p class="enterprise-login__eyebrow">ENTERPRISE KNOWLEDGE INTELLIGENCE</p>
        <h1>让每一次回答<br /><em>都有据可循</em></h1>
        <p class="enterprise-login__lead">统一连接集团知识资产，在组织权限边界内提供准确、可追溯、可持续治理的智能服务。</p>

        <div class="enterprise-login__trust-grid">
          <article><span>01</span><b>全链路审计</b><p>查询、引用、导出全程留痕</p><i>ONLINE</i></article>
          <article><span>02</span><b>细粒度权限</b><p>组织、角色、文档三级隔离</p><i>ENFORCED</i></article>
          <article><span>03</span><b>质量闭环</b><p>答案可信度和风险实时监控</p><i>MONITORED</i></article>
        </div>

        <div class="enterprise-login__telemetry"><span>今日可信回答率 <b>96.8%</b></span><span>已保护知识资产 <b>12,480</b></span><span>待处置风险 <b class="warning">7</b></span></div>
      </article>

      <aside class="enterprise-login__access">
        <div class="enterprise-login__access-label"><span>SECURE ACCESS</span><b>身份认证中心</b></div>
        <LoginAccessForm
          variant="enterprise"
          title="安全登录"
          summary="使用企业身份进入集团知识智能平台。"
          account-label="企业账号"
          account-placeholder="请输入用户名或邮箱"
          primary-action="进入知识中枢"
          secondary-action="通过企业 SSO 登录"
          footer="连接已加密 · 登录行为将被审计 · 数据不会离开组织权限边界"
          organization="华东集团总部"
          :submitting="submitting"
          @submit="emit('submit', $event)"
        />
        <div class="enterprise-login__compliance"><span>ISO 27001</span><span>等保三级</span><span>国密传输</span></div>
      </aside>
    </section>
  </main>
</template>

<style scoped lang="scss">
.enterprise-login { min-height: 100dvh; height: 100dvh; display: grid; grid-template-rows: auto 1fr; overflow-x: hidden; padding: clamp(18px, 2vw, 32px); background: #050f1b; color: #e6f0fb; }
.enterprise-login::before { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(circle at 18% 45%, rgb(31 111 235 / 13%), transparent 30%), radial-gradient(circle at 85% 18%, rgb(64 201 255 / 8%), transparent 28%); content: ''; }
.enterprise-login__topbar { position: relative; z-index: 1; width: min(100%, 1720px); min-height: 50px; display: flex; align-items: flex-start; justify-content: space-between; margin: 0 auto 14px; }
.enterprise-login__identity, .enterprise-login__status { display: flex; align-items: center; gap: 11px; }
.enterprise-login__identity > span { display: grid; width: 40px; height: 40px; place-items: center; border: 1px solid #2d5474; border-radius: 9px; background: #0c2134; color: #40c9ff; font-size: 11px; font-weight: 900; }
.enterprise-login__identity strong { font-size: 14px; letter-spacing: .08em; }.enterprise-login__identity i { border-left: 1px solid #274158; padding-left: 11px; color: #6f8ba4; font-size: 9px; font-style: normal; letter-spacing: .16em; }
.enterprise-login__status > span { display: inline-flex; align-items: center; gap: 7px; border: 1px solid #1d354d; border-radius: 8px; padding: 9px 11px; background: #091a29; color: #8ca2b8; font-size: 10px; }.enterprise-login__status b { width: 7px; height: 7px; border-radius: 50%; background: #58c99b; box-shadow: 0 0 0 4px rgb(88 201 155 / 10%); }
.enterprise-login__stage { position: relative; z-index: 1; width: min(100%, 1720px); min-height: 0; display: grid; grid-template-columns: minmax(0, 1.22fr) minmax(460px, .78fr); overflow: hidden; margin: 0 auto; border: 1px solid #18334a; background: #071624; box-shadow: 0 26px 80px rgb(0 0 0 / 32%); }
.enterprise-login__command { position: relative; display: flex; flex-direction: column; justify-content: center; overflow: hidden; padding: clamp(52px, 7vw, 122px); background: linear-gradient(142deg, #071321, #0b263c 58%, #0b3540); }
.enterprise-login__command::after { position: absolute; right: -22%; bottom: -54%; width: min(62vw, 900px); aspect-ratio: 1; border: 1px solid rgb(64 201 255 / 12%); border-radius: 50%; box-shadow: 0 0 0 72px rgb(64 201 255 / 3%), 0 0 0 144px rgb(64 201 255 / 2%); content: ''; }
.enterprise-login__eyebrow { position: relative; z-index: 1; margin: 0 0 18px; color: #40c9ff; font-size: 11px; font-weight: 800; letter-spacing: .18em; }
.enterprise-login h1 { position: relative; z-index: 1; margin: 0; color: #eaf5ff; font-size: clamp(52px, 5.5vw, 88px); line-height: 1.01; letter-spacing: -.065em; }.enterprise-login h1 em { color: #40c9ff; font-style: normal; }
.enterprise-login__lead { position: relative; z-index: 1; max-width: 720px; margin: 24px 0 0; color: #8fa9bf; font-size: clamp(14px, 1.05vw, 17px); line-height: 1.9; }
.enterprise-login__trust-grid { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: clamp(34px, 5vh, 68px); }
.enterprise-login__trust-grid article { position: relative; min-height: 132px; border: 1px solid #21435d; padding: 18px; background: rgb(5 20 32 / 52%); }
.enterprise-login__trust-grid span { color: #55758e; font: 10px monospace; }.enterprise-login__trust-grid b { display: block; margin-top: 13px; color: #e6f0fb; font-size: 13px; }.enterprise-login__trust-grid p { margin: 7px 0 0; color: #7892a8; font-size: 10px; line-height: 1.6; }.enterprise-login__trust-grid i { position: absolute; right: 12px; top: 12px; color: #58c99b; font: 8px monospace; font-style: normal; }
.enterprise-login__telemetry { position: relative; z-index: 1; display: flex; flex-wrap: wrap; gap: 18px 30px; margin-top: 22px; color: #718ba2; font-size: 10px; }.enterprise-login__telemetry b { margin-left: 5px; color: #ddecf9; font-size: 12px; }.enterprise-login__telemetry .warning { color: #f0ad55; }
.enterprise-login__access { min-width: 0; display: grid; grid-template-rows: auto 1fr auto; padding: clamp(34px, 5vw, 84px); background: #091827; }
.enterprise-login__access-label span, .enterprise-login__access-label b { display: block; }.enterprise-login__access-label span { color: #486980; font: 9px monospace; letter-spacing: .15em; }.enterprise-login__access-label b { margin-top: 5px; color: #8ca2b8; font-size: 11px; }
.enterprise-login__compliance { display: flex; justify-content: center; gap: 8px; }.enterprise-login__compliance span { border: 1px solid #1d354d; border-radius: 5px; padding: 5px 7px; color: #668299; font: 8px monospace; }

@media (max-width: 1180px) {
  .enterprise-login__stage { grid-template-columns: minmax(0, 1fr) minmax(410px, .84fr); }
  .enterprise-login__command { padding: 54px; }
  .enterprise-login__access { padding: 46px; }
  .enterprise-login h1 { font-size: clamp(50px, 6vw, 68px); }
}

@media (max-width: 900px) {
  .enterprise-login { height: auto; padding: 14px; }
  .enterprise-login__stage { min-height: auto; grid-template-columns: 1fr; }
  .enterprise-login__command { min-height: 560px; padding: 54px; }
  .enterprise-login__access { min-height: 680px; padding: 50px; }
}

@media (max-width: 600px) {
  .enterprise-login { padding: 10px; }
  .enterprise-login__identity i, .enterprise-login__status > span { display: none; }
  .enterprise-login__command { min-height: auto; padding: 40px 22px; }
  .enterprise-login h1 { font-size: clamp(40px, 13vw, 56px); }
  .enterprise-login__lead { font-size: 13px; }
  .enterprise-login__trust-grid { grid-template-columns: 1fr; margin-top: 30px; }
  .enterprise-login__trust-grid article { min-height: 96px; }
  .enterprise-login__telemetry { display: none; }
  .enterprise-login__access { min-height: 650px; padding: 34px 22px; }
}
</style>
