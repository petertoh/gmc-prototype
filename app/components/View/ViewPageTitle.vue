<template>
  <h1 class="view-page-title t-heading">
    <BaseNode :node-type="type" :hide-tag="true"><slot /></BaseNode>
  </h1>
</template>

<script lang="ts" setup>
defineProps<{
  type: string
}>()
</script>

<style scoped>
.view-page-title {
  text-align: center;
  text-wrap: balance;
  padding: 0 calc(var(--width-gutter) * 2);
  margin: 1rem auto;
}
</style>
