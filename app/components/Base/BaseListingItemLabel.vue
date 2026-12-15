<template>
  <h3 class="listing-item-label t-subheading">
    <slot />
  </h3>
</template>

<script lang="ts" setup></script>

<style scoped>
h3 {
  padding-left: calc(var(--width-gutter) - var(--width-gutter-small));
  margin: 0;
  color: var(--color-text-muted);
}
</style>
