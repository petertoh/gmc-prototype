<template>
  <h4>
    <NuxtLink v-if="to" :to="to">
      <slot />
    </NuxtLink>
    <template v-else>
      <slot />
    </template>
  </h4>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'
const props = defineProps<{
  to?: RouteLocationRaw | null
}>()
</script>

<style scoped>
h4 {
  margin: 0;
  a {
    text-decoration: underline;
    color: inherit;
  }
}
</style>
