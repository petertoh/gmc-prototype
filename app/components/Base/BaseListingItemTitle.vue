<template>
  <h4
    class="listing-item-title"
    :class="{ 'listing-item-title--impossible': isImpossible }"
  >
    <NuxtLink v-if="isImpossible && to" :to="to">
      <slot />
    </NuxtLink>
    <LinkRevealHref v-else-if="to" :href="String(to)">
      <slot />
    </LinkRevealHref>
    <template v-else>
      <slot />
    </template>
  </h4>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'
const props = defineProps<{
  to?: RouteLocationRaw | null
  isImpossible?: boolean | null
}>()
</script>

<style scoped>
.listing-item-title {
  margin: 0;
  a {
    text-decoration: underline;
    color: inherit;
  }
}
.listing-item-title--impossible {
  /* text-shadow: 0 0 4px var(--background-color-node-impossible); */
  a {
    background-color: var(--background-color-impossible);
  }
  a:hover {
    color: var(--color-link);
  }
}
</style>
