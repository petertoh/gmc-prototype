<template>
  <NuxtLink :to="href">
    <span class="label"><slot /></span>
    <span class="href">{{ href }}</span>
  </NuxtLink>
</template>

<script lang="ts" setup>
const props = defineProps<{
  href: string
}>()
</script>

<style scoped>
.href {
  display: none;
  a:hover & {
    display: inline;
    word-break: break-all;
  }
}
.label {
  display: inline;
  a:hover & {
    display: none;
  }
}
a:hover {
  color: var(--color-link);
  text-decoration: underline;
}
</style>
