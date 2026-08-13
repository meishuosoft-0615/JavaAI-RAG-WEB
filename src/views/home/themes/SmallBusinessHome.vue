<script setup lang="ts">
import { ArrowRight, Check, FolderOpened, Plus, Promotion } from '@element-plus/icons-vue';

defineProps<{ displayName: string }>();
const prompts = ['生成客服回复', '总结产品差异', '整理新人培训清单', '查找退款流程'];
const documents = [
  { icon: '产', title: '产品与定价', meta: '12 份资料 · 今天使用 28 次', time: '刚刚' },
  { icon: '客', title: '客户服务手册', meta: '8 份资料 · 今天使用 16 次', time: '昨天' },
  { icon: '团', title: '团队制度与培训', meta: '12 份资料 · 今天使用 9 次', time: '3 天前' },
];
</script>

<template>
  <main class="small-home">
    <section class="small-home__ask-first">
      <div class="small-home__assistant"><span>知</span><i></i></div>
      <p class="small-home__eyebrow">你的 AI 知识搭档已经准备好了</p>
      <h1>{{ displayName }}，今天想先解决什么？</h1>
      <p class="small-home__lead">我已读过团队的 32 份资料，会给你清楚、可复制，并且有来源的答案。</p>
      <div class="small-home__composer">
        <el-input type="textarea" :rows="3" resize="none" placeholder="直接输入问题，例如：帮我整理一段专业版续费回复…" />
        <div><span><el-button size="small" plain :icon="Plus">添加资料</el-button><el-button size="small" plain>全部资料⌄</el-button></span><el-button type="primary" :icon="Promotion">问知小助</el-button></div>
      </div>
      <div class="small-home__prompts"><button v-for="prompt in prompts" :key="prompt" type="button">{{ prompt }}</button></div>
    </section>

    <section class="small-home__content">
      <article class="small-home__card small-home__recent">
        <header><div><small>MY KNOWLEDGE</small><h2>最近用过的资料</h2></div><router-link to="/admin/kb/documents">查看全部 <ArrowRight /></router-link></header>
        <div v-for="document in documents" :key="document.title" class="small-home__document">
          <span>{{ document.icon }}</span><div><strong>{{ document.title }}</strong><small>{{ document.meta }}</small></div><time>{{ document.time }}</time>
        </div>
      </article>

      <article class="small-home__card small-home__upload">
        <header><div><small>MAKE IT SMARTER</small><h2>让知小助懂得更多</h2></div><span>PDF / Word / Excel</span></header>
        <div class="small-home__dropzone"><el-icon><FolderOpened /></el-icon><strong>拖入资料，马上可以提问</strong><p>系统会自动整理内容，不需要复杂配置。</p><el-button type="primary" plain :icon="Plus">上传资料</el-button></div>
        <div class="small-home__tip"><el-icon><Check /></el-icon><p><b>一个小建议</b>“产品与定价”里有 2 份相似资料，合并后回答会更准确。</p></div>
      </article>
    </section>
  </main>
</template>

<style scoped lang="scss">
.small-home { min-height: calc(100dvh - 62px); padding: clamp(28px, 4vw, 64px) clamp(20px, 5vw, 84px) 52px; background: radial-gradient(circle at 84% 4%, rgb(113 102 232 / 13%), transparent 28%), #fbf7f2; color: #30283a; }
.small-home__ask-first { max-width: 940px; margin: 0 auto; text-align: center; }
.small-home__assistant { position: relative; width: 58px; height: 58px; display: grid; place-items: center; margin: auto; border-radius: 20px 20px 7px 20px; background: linear-gradient(145deg, #ef7d5d, #7166e8); color: #fff; font-size: 22px; font-weight: 900; box-shadow: 0 16px 34px rgb(122 88 152 / 22%); }.small-home__assistant i { position: absolute; right: -2px; top: -2px; width: 12px; height: 12px; border: 3px solid #fbf7f2; border-radius: 50%; background: #5abf9c; }
.small-home__eyebrow { margin: 18px 0 9px; color: #ef7d5d; font-size: 11px; font-weight: 800; letter-spacing: .08em; }.small-home h1 { margin: 0; color: #30283a; font-size: clamp(34px, 4.2vw, 58px); line-height: 1.15; letter-spacing: -.055em; }.small-home__lead { margin: 13px 0 26px; color: #7c7186; font-size: 14px; }
.small-home__composer { border: 1px solid #e9e0dc; border-radius: 24px; padding: 18px; background: #fffdfb; box-shadow: 0 18px 50px rgb(74 55 68 / 11%); text-align: left; }.small-home__composer :deep(.el-textarea__inner) { border: 0; background: transparent; box-shadow: none; color: #30283a; font-size: 15px; line-height: 1.7; }.small-home__composer > div { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 10px; }.small-home__composer > div > span { display: flex; gap: 8px; }
.small-home__prompts { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 14px; }.small-home__prompts button { border: 1px solid #e9e0dc; border-radius: 999px; padding: 8px 13px; background: rgb(255 253 251 / 80%); color: #7166e8; cursor: pointer; font-size: 11px; }
.small-home__content { max-width: 1180px; display: grid; grid-template-columns: 1.08fr .92fr; gap: 18px; margin: 42px auto 0; }.small-home__card { border: 1px solid #e9e0dc; border-radius: 22px; padding: 22px; background: #fffdfb; box-shadow: 0 14px 36px rgb(74 55 68 / 7%); }.small-home__card header { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 10px; }.small-home__card header small { color: #ef7d5d; font-size: 9px; font-weight: 800; letter-spacing: .12em; }.small-home__card h2 { margin: 5px 0 0; font-size: 18px; }.small-home__card header a, .small-home__card header > span { display: inline-flex; align-items: center; gap: 4px; color: #7166e8; font-size: 11px; }
.small-home__document { display: grid; grid-template-columns: 44px 1fr auto; align-items: center; gap: 12px; border-bottom: 1px solid #eee6e1; padding: 14px 0; }.small-home__document:last-child { border: 0; }.small-home__document > span { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 13px; background: #f2ecff; color: #7166e8; font-weight: 800; }.small-home__document strong, .small-home__document small { display: block; }.small-home__document strong { font-size: 13px; }.small-home__document small, .small-home__document time { margin-top: 5px; color: #8d8295; font-size: 10px; }
.small-home__dropzone { border: 1px dashed #d9cdd1; border-radius: 16px; padding: 25px; background: #faf4f0; text-align: center; }.small-home__dropzone .el-icon { color: #7166e8; font-size: 28px; }.small-home__dropzone strong { display: block; margin-top: 10px; font-size: 13px; }.small-home__dropzone p { margin: 7px 0 14px; color: #8d8295; font-size: 11px; }.small-home__tip { display: flex; gap: 9px; margin-top: 12px; border-radius: 14px; padding: 12px; background: #eaf7f2; color: #6b8178; }.small-home__tip .el-icon { flex: 0 0 auto; margin-top: 2px; color: #3ca980; }.small-home__tip p { margin: 0; font-size: 10px; line-height: 1.6; }.small-home__tip b { display: block; color: #357d64; }
@media (max-width: 1180px) { .small-home { padding-inline: 34px; }.small-home__content { grid-template-columns: 1fr 1fr; } }
@media (max-width: 900px) { .small-home { padding: 34px 24px 46px; }.small-home__content { grid-template-columns: 1fr; margin-top: 32px; } }
@media (max-width: 600px) { .small-home { padding: 26px 14px 34px; }.small-home h1 { font-size: 36px; }.small-home__lead { font-size: 12px; line-height: 1.7; }.small-home__composer { border-radius: 18px; padding: 13px; }.small-home__composer > div { align-items: stretch; flex-direction: column; }.small-home__composer > div > span { overflow-x: auto; }.small-home__composer .el-button--primary { width: 100%; }.small-home__card { border-radius: 18px; padding: 17px; }.small-home__document { grid-template-columns: 40px 1fr; }.small-home__document time { display: none; } }
</style>
