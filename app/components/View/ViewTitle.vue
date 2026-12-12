<template>
  <component :is="component || 'h2'" class="view-title t-heading">
    <slot />
  </component>
</template>

<script lang="ts" setup>
defineProps<{
  component?: string
}>()
</script>

<style scoped>
.view-title {
  padding-left: var(--width-gutter);
  margin-top: 0;
}
</style>
