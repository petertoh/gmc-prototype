<template>
  <div class="project-details">
    <div class="project-details__detail t-heading">
      <span>Year: </span>
      <span class="project-details__detail-value"
        ><BaseDate :date="dates || undefined"
      /></span>
    </div>
    <div
      v-for="detail in details"
      :key="detail.label"
      class="project-details__detail t-heading"
    >
      <span>{{ detail.label }}: </span>
      <span class="project-details__detail-value">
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
    type: Array as PropType<{ label: string; value: string }[]>,
    default: () => [],
  },
})
</script>

<style scoped>
.project-details {
  margin-bottom: 2em;
}
.project-details__detail {
  padding-left: var(--width-gutter);
  margin: 0;
}
.project-details__detail-value {
  opacity: 0.4;
}
</style>
