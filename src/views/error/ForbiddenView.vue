<template>
  <section class="forbidden-view">
    <el-empty description="没有权限访问该页面">
      <el-button type="primary" @click="$router.replace('/chat')">返回知识问答</el-button>
    </el-empty>
  </section>
</template>

<style scoped lang="scss">
.forbidden-view {
  display: grid;
  min-height: 420px;
  place-items: center;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  background: #ffffff;
}
</style>
