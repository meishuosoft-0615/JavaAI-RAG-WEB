<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const pageTitle = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : ''));
</script>

<template>
  <el-breadcrumb v-if="pageTitle" class="app-breadcrumb" separator="/">
    <el-breadcrumb-item :to="{ path: '/chat' }">首页</el-breadcrumb-item>
    <el-breadcrumb-item>{{ pageTitle }}</el-breadcrumb-item>
  </el-breadcrumb>
</template>

<style scoped lang="scss">
.app-breadcrumb {
  margin-bottom: 14px;
}
</style>
