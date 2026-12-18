<template>
  <span class="hover-label">
    <span class="hover-label__hover"
      >{{ hoverText }}<span class="hover-label__space" /></span
    ><span><slot /></span>
  </span>
</template>

<script lang="ts" setup>
defineProps<{
  hoverText: string
}>()
</script>

<style scoped>
.hover-label__hover {
  display: none;
  color: var(--color-text-muted);
  a & {
    color: var(--color-link);
    opacity: 0.4;
  }
}

.hover-label:hover .hover-label__hover {
  display: inline;
}

.hover-label__space {
  display: inline-block;
  width: 0.25em;
}
</style>
