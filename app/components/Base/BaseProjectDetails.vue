<template>
  <div class="project-details">
    <div class="project-details__detail">
      <span class="t-heading">Year: </span>
      <span class="project-details__detail-value"
        ><BaseDate :date="dates || undefined"
      /></span>
    </div>

    <div
      v-for="detail in details"
      :key="detail.label"
      class="project-details__detail"
    >
      <span class="t-heading">{{ detail.label }}: </span>
      <NuxtLink
        v-if="detail.to"
        :to="detail.to"
        class="project-details__detail-value"
      >
        {{ detail.value }}
      </NuxtLink>
      <span v-else class="project-details__detail-value">
        {{ detail.value }}
      </span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue'

const props = defineProps({
  dates: {
    type: Object as PropType<DateFields>,
    default: null,
  },
  details: {
    type: Array as PropType<{ label: string; value: string; to?: string }[]>,
    default: () => [],
  },
})
</script>

<style scoped>
.project-details {
  margin-bottom: var(--spacing-view-item);
}
.project-details__detail {
  display: grid;
  grid-template-columns: 7rem auto;
  gap: 1rem;
  padding-left: var(--width-gutter);
  margin: 0;
}
</style>
