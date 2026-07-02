<script setup lang="ts">
defineProps<{
  title: string;
  value?: string | number;
  suffix?: string;
  description?: string;
}>();
</script>

<template>
  <div class="metric-card">
    <p class="metric-card__title">{{ title }}</p>
    <strong class="metric-card__value">
      {{ value ?? '-' }}
      <span v-if="value !== undefined && suffix">{{ suffix }}</span>
    </strong>
    <p v-if="description" class="metric-card__description">{{ description }}</p>
  </div>
</template>

<style scoped lang="scss">
.metric-card {
  min-height: 104px;
  border: 1px solid #d9e2ef;
  border-radius: 8px;
  padding: 16px;
  background: #ffffff;
}

.metric-card__title {
  margin: 0;
  color: #63718a;
  font-size: 13px;
}

.metric-card__value {
  display: block;
  margin-top: 10px;
  color: #172033;
  font-size: 26px;
  line-height: 1.2;

  span {
    margin-left: 2px;
    font-size: 14px;
  }
}

.metric-card__description {
  margin: 8px 0 0;
  color: #8a96a8;
  font-size: 12px;
}
</style>
