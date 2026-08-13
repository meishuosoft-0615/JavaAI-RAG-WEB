<script setup lang="ts">
import ThemeSwitcher from '@/components/layout/ThemeSwitcher.vue';
import LoginAccessForm from '@/views/login/components/LoginAccessForm.vue';

defineProps<{ submitting: boolean }>();
const emit = defineEmits<{ submit: [credentials: { username: string; password: string }] }>();
</script>

<template>
  <main class="growth-login">
    <section class="growth-login__brand">
      <header class="growth-login__brand-head"><span class="growth-login__mark">KF</span><strong>Knowledge Flow</strong><div class="growth-login__mobile-switch"><ThemeSwitcher /></div></header>
      <div class="growth-login__story">
        <p class="growth-login__eyebrow">成长团队的知识运营平台</p>
        <h1>让团队知识<br /><em>持续流动</em></h1>
        <p class="growth-login__lead">连接产品、销售、客户成功与运营，把分散资料变成每个人都能使用的团队能力。</p>

        <div class="growth-login__workflow">
          <article><b>01</b><span><strong>汇集资料</strong><small>接入文档、网页与业务系统</small></span><i>✓</i></article>
          <article><b>02</b><span><strong>组织发布</strong><small>协作完善并形成统一答案</small></span><i>✓</i></article>
          <article><b>03</b><span><strong>应用优化</strong><small>跟踪采用率与知识成效</small></span><i>↗</i></article>
        </div>

        <div class="growth-login__result"><span>本周团队已节省</span><strong>126.5 小时</strong><small>来自 2,486 次知识问答</small></div>
      </div>
    </section>

    <section class="growth-login__access">
      <header class="growth-login__access-head"><span>企业 RAG 智能知识库</span><div class="growth-login__desktop-switch"><ThemeSwitcher /></div></header>
      <div class="growth-login__form-shell">
        <LoginAccessForm
          variant="growth"
          title="登录团队工作区"
          summary="继续构建属于团队的知识能力。"
          account-label="工作邮箱"
          account-placeholder="name@company.com"
          primary-action="进入工作区"
          secondary-action="使用企业 SSO 登录"
          footer="还没有团队空间？免费创建 · 数据始终隔离在所属工作区"
          :submitting="submitting"
          @submit="emit('submit', $event)"
        />
      </div>
      <footer class="growth-login__customer"><span>已服务成长团队</span><b>3,200+</b><i></i><span>知识采用率平均提升</span><b>41%</b></footer>
    </section>
  </main>
</template>

<style scoped lang="scss">
.growth-login { min-height: 100dvh; display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(480px, .92fr); overflow-x: hidden; background: #f4f7fb; color: #172b49; }
.growth-login__brand { position: relative; min-height: 100dvh; display: flex; flex-direction: column; overflow: hidden; padding: clamp(28px, 3.3vw, 58px) clamp(40px, 6vw, 112px); background: linear-gradient(138deg, #102846 0%, #174d69 54%, #148276 100%); color: #fff; }
.growth-login__brand::before { position: absolute; inset: 0; background-image: linear-gradient(rgb(255 255 255 / 4%) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 4%) 1px, transparent 1px); background-size: 54px 54px; mask-image: linear-gradient(to bottom, transparent, #000 35%, #000); content: ''; }
.growth-login__brand::after { position: absolute; right: -18%; bottom: -20%; width: 62%; aspect-ratio: 1; border: 1px solid rgb(70 230 197 / 24%); border-radius: 50%; box-shadow: 0 0 0 54px rgb(70 230 197 / 5%), 0 0 0 108px rgb(70 230 197 / 4%); content: ''; }
.growth-login__brand-head { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; font-size: 15px; letter-spacing: .01em; }
.growth-login__mobile-switch { display: none; margin-left: auto; }
.growth-login__mark { display: grid; width: 42px; height: 42px; place-items: center; border-radius: 11px; background: linear-gradient(145deg, #315bea, #38c68a); font-size: 12px; font-weight: 900; box-shadow: 0 12px 30px rgb(0 0 0 / 18%); }
.growth-login__story { position: relative; z-index: 1; max-width: 720px; display: flex; flex: 1; flex-direction: column; justify-content: center; padding: 42px 0; }
.growth-login__eyebrow { margin: 0 0 18px; color: #77ead0; font-size: 12px; font-weight: 800; letter-spacing: .14em; }
.growth-login h1 { margin: 0; color: #fff; font-size: clamp(50px, 5.4vw, 88px); line-height: 1.02; letter-spacing: -.065em; }
.growth-login h1 em { color: #78ebcf; font-style: normal; }
.growth-login__lead { max-width: 620px; margin: 22px 0 0; color: rgb(255 255 255 / 72%); font-size: clamp(14px, 1.1vw, 17px); line-height: 1.9; }
.growth-login__workflow { display: grid; gap: 10px; margin-top: clamp(32px, 5vh, 60px); }
.growth-login__workflow article { display: grid; grid-template-columns: 42px 1fr 32px; align-items: center; gap: 14px; border: 1px solid rgb(255 255 255 / 15%); border-radius: 16px; padding: 13px 16px; background: rgb(4 29 48 / 28%); backdrop-filter: blur(12px); }
.growth-login__workflow article > b { color: #78ebcf; font-size: 11px; }
.growth-login__workflow strong, .growth-login__workflow small { display: block; }
.growth-login__workflow strong { font-size: 13px; }
.growth-login__workflow small { margin-top: 4px; color: rgb(255 255 255 / 57%); font-size: 11px; }
.growth-login__workflow i { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 50%; background: rgb(56 198 138 / 18%); color: #78ebcf; font-size: 12px; font-style: normal; }
.growth-login__result { display: flex; align-items: baseline; gap: 10px; margin-top: 22px; color: rgb(255 255 255 / 65%); font-size: 11px; }
.growth-login__result strong { color: #fff; font-size: 18px; }
.growth-login__result small { margin-left: auto; }
.growth-login__access { min-width: 0; display: grid; grid-template-rows: auto 1fr auto; padding: clamp(24px, 3vw, 46px) clamp(38px, 6vw, 100px); background: #fff; }
.growth-login__access-head { display: flex; min-height: 44px; align-items: flex-start; justify-content: space-between; gap: 20px; color: #74859a; font-size: 12px; }
.growth-login__form-shell { width: min(100%, 480px); display: grid; place-items: center; margin: auto; padding-block: 34px; }
.growth-login__customer { display: flex; align-items: center; justify-content: center; gap: 8px; color: #8a99aa; font-size: 10px; }
.growth-login__customer b { color: #315bea; font-size: 12px; }.growth-login__customer i { width: 1px; height: 18px; margin: 0 8px; background: #dce5ef; }

@media (max-width: 1180px) {
  .growth-login { grid-template-columns: minmax(0, 1fr) minmax(420px, .92fr); }
  .growth-login__brand { padding-inline: 48px; }
  .growth-login__access { padding-inline: 44px; }
  .growth-login h1 { font-size: clamp(52px, 6vw, 70px); }
}

@media (max-width: 900px) {
  .growth-login { grid-template-columns: 1fr; }
  .growth-login__brand { min-height: auto; padding: 34px 42px 48px; }
  .growth-login__story { max-width: none; padding-bottom: 0; }
  .growth-login__workflow { grid-template-columns: repeat(3, 1fr); }
  .growth-login__workflow article { grid-template-columns: 1fr; align-content: start; }
  .growth-login__workflow article > i { display: none; }
  .growth-login__access { min-height: 650px; }
  .growth-login__mobile-switch { display: block; }
  .growth-login__desktop-switch { display: none; }
}

@media (max-width: 600px) {
  .growth-login__brand { padding: 24px 22px 34px; }
  .growth-login h1 { font-size: clamp(42px, 13vw, 58px); }
  .growth-login__lead { font-size: 13px; }
  .growth-login__workflow { grid-template-columns: 1fr; gap: 8px; margin-top: 30px; }
  .growth-login__workflow article { grid-template-columns: 34px 1fr; }
  .growth-login__result { flex-wrap: wrap; }.growth-login__result small { width: 100%; margin: 0; }
  .growth-login__access { min-height: 620px; padding: 18px 22px 32px; }
  .growth-login__access-head > span { display: none; }
  .growth-login__access-head { justify-content: flex-end; }
  .growth-login__customer { flex-wrap: wrap; }
}
</style>
