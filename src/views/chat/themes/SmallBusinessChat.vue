<script setup lang="ts">
import { Plus, Promotion } from '@element-plus/icons-vue';
import ChatInput from '@/components/chat/ChatInput.vue';
import ChatMessageList from '@/components/chat/ChatMessageList.vue';
import type { ChatMessage, ChatSession, Citation } from '@/types/chat';
import type { KnowledgeSpace } from '@/types/kb';

defineProps<{ spaces: KnowledgeSpace[]; sessions: ChatSession[]; messages: ChatMessage[]; currentSpaceId?: string; currentSessionId?: string; spacesLoading: boolean; sessionsLoading: boolean; generating: boolean; hasSpaces: boolean }>();
const emit = defineEmits<{ send:[question:string]; stop:[]; 'new-session':[]; 'select-session':[session:ChatSession]; 'space-change':[spaceId:string]; 'open-citation':[citation:Citation]; feedback:[payload:{messageId:string;feedbackType:'LIKE'|'DISLIKE'}]; retry:[message:ChatMessage] }>();
const prompts = ['生成一段客服回复', '对比基础版和专业版', '整理新人培训清单'];
</script>

<template>
  <main class="small-chat">
    <header class="small-chat__heading"><div><span>知</span><div><small>AI KNOWLEDGE PARTNER</small><h1>问一问知小助</h1><p>基于你的资料，直接得到可以拿去使用的答案。</p></div></div><el-select :model-value="currentSpaceId" :loading="spacesLoading" placeholder="选择资料范围" @update:model-value="emit('space-change',$event)"><el-option v-for="space in spaces" :key="space.id" :label="space.name" :value="space.id" /></el-select></header>

    <section class="small-chat__recent-strip">
      <button class="small-chat__new" type="button" @click="emit('new-session')"><el-icon><Plus /></el-icon><span>开始新问题</span></button>
      <div class="small-chat__recent-scroll"><button v-for="session in sessions" :key="session.id" type="button" :class="{active:session.id===currentSessionId}" @click="emit('select-session',session)"><strong>{{ session.title }}</strong><small>最近使用</small></button><span v-if="!sessionsLoading && sessions.length===0">还没有历史问题，直接开始吧</span></div>
    </section>

    <section class="small-chat__workspace">
      <div v-if="messages.length===0" class="small-chat__welcome"><div>✨</div><h2>现在，需要我帮你做什么？</h2><p>我会先读团队资料，再用简单清楚的话回答你，并把答案来源放在旁边。</p><div><button v-for="prompt in prompts" :key="prompt" type="button" @click="emit('send',prompt)"><span>{{ prompt }}</span><el-icon><Promotion /></el-icon></button></div></div>
      <el-alert v-if="!spacesLoading && !hasSpaces" title="先上传一份资料，就可以开始提问" type="warning" show-icon :closable="false" />
      <ChatMessageList v-if="messages.length>0" :messages="messages" @open-citation="emit('open-citation',$event)" @feedback="emit('feedback',$event)" @retry="emit('retry',$event)" />
      <ChatInput :loading="generating" :disabled="!currentSpaceId || !hasSpaces" @send="emit('send',$event)" @stop="emit('stop')" />
      <footer>知小助可能会犯错，重要信息请结合引用资料确认。</footer>
    </section>
  </main>
</template>

<style scoped lang="scss">
.small-chat { min-height: calc(100dvh - 110px); padding: clamp(20px, 3vw, 42px) clamp(18px, 5vw, 78px) 38px; background: radial-gradient(circle at 85% 3%, rgb(113 102 232 / 11%), transparent 26%), #fbf7f2; color: #30283a; }.small-chat__heading { max-width: 1280px; display: flex; align-items: center; justify-content: space-between; gap: 20px; margin: 0 auto 22px; }.small-chat__heading > div { display: flex; align-items: center; gap: 14px; }.small-chat__heading > div > span { display: grid; width: 48px; height: 48px; place-items: center; border-radius: 17px 17px 6px 17px; background: linear-gradient(145deg,#ef7d5d,#7166e8); color: #fff; font-weight: 900; box-shadow: 0 12px 28px rgb(122 88 152 / 20%); }.small-chat__heading small { color: #ef7d5d; font-size: 8px; font-weight: 800; letter-spacing: .13em; }.small-chat__heading h1 { margin: 3px 0; font-size: 24px; }.small-chat__heading p { margin: 0; color: #7c7186; font-size: 11px; }.small-chat__heading .el-select { width: min(300px, 34vw); }
.small-chat__recent-strip { max-width: 1280px; display: grid; grid-template-columns: 160px 1fr; gap: 10px; margin: 0 auto 14px; }.small-chat__new, .small-chat__recent-scroll button { min-height: 58px; border: 1px solid #e9e0dc; border-radius: 16px; background: #fffdfb; color: #30283a; cursor: pointer; }.small-chat__new { display: flex; align-items: center; justify-content: center; gap: 8px; background: #30283a; color: #fff; font-weight: 700; }.small-chat__recent-scroll { display: flex; gap: 9px; overflow-x: auto; padding-bottom: 2px; }.small-chat__recent-scroll button { min-width: 185px; padding: 10px 13px; text-align: left; }.small-chat__recent-scroll button.active { border-color: #7166e8; background: #f4efff; }.small-chat__recent-scroll strong, .small-chat__recent-scroll small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.small-chat__recent-scroll strong { font-size: 11px; }.small-chat__recent-scroll small { margin-top: 5px; color: #8b8093; font-size: 9px; }.small-chat__recent-scroll > span { display: flex; align-items: center; color: #8b8093; font-size: 11px; }
.small-chat__workspace { max-width: 1080px; min-height: 600px; display: grid; grid-template-rows: 1fr auto auto; overflow: hidden; margin: auto; border: 1px solid #e9e0dc; border-radius: 24px; background: #fffdfb; box-shadow: 0 18px 48px rgb(74 55 68 / 9%); }.small-chat__welcome { display: grid; place-content: center; padding: 48px; text-align: center; }.small-chat__welcome > div:first-child { font-size: 32px; }.small-chat__welcome h2 { margin: 14px 0 8px; font-size: clamp(23px, 3vw, 34px); }.small-chat__welcome > p { max-width: 560px; margin: 0 auto; color: #7c7186; font-size: 12px; line-height: 1.8; }.small-chat__welcome > div:last-child { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-top: 28px; }.small-chat__welcome button { display: flex; align-items: center; justify-content: space-between; gap: 10px; border: 1px solid #e9e0dc; border-radius: 14px; padding: 13px; background: #fbf7f2; color: #51475a; cursor: pointer; font-size: 11px; text-align: left; }.small-chat__welcome button:hover { border-color: #7166e8; color: #7166e8; }.small-chat__workspace :deep(.chat-message-list) { padding: 24px clamp(18px,4vw,54px); }.small-chat__workspace :deep(.chat-input) { border-top-color: #e9e0dc; padding: 16px clamp(18px,4vw,54px); background: #fffdfb; }.small-chat__workspace > footer { padding: 0 18px 12px; color: #9a8f9f; font-size: 9px; text-align: center; }
@media (max-width: 1180px) { .small-chat { padding-inline: 30px; }.small-chat__workspace { min-height: 580px; } }
@media (max-width: 900px) { .small-chat { padding: 24px 18px 32px; }.small-chat__recent-strip { grid-template-columns: 132px 1fr; }.small-chat__workspace { min-height: calc(100dvh - 280px); }.small-chat__welcome > div:last-child { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .small-chat { padding: 18px 10px 24px; }.small-chat__heading { align-items: flex-start; flex-direction: column; }.small-chat__heading .el-select { width: 100%; }.small-chat__heading p { line-height: 1.6; }.small-chat__recent-strip { grid-template-columns: 1fr; }.small-chat__new { min-height: 46px; }.small-chat__workspace { min-height: 590px; border-radius: 18px; }.small-chat__welcome { padding: 30px 16px; }.small-chat__workspace :deep(.chat-input) { padding: 12px; } }
</style>
