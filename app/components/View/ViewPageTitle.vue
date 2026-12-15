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
  margin: 0 auto 1em;
}
</style>
