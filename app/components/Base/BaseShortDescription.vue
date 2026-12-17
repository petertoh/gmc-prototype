<template>
  <p class="short-description">
    <slot />
    <span class="short-description__space" />
    <NuxtLink v-if="to" :to="to" class="short-description__link">
      {{ label || 'Continue reading' }}
    </NuxtLink>
  </p>
</template>

<script lang="ts" setup>
const props = defineProps<{
  to?: string
  label?: string
}>()
</script>

<style scoped>
.short-description {
  margin: 0 0 1em;
}
.short-description__link {
  display: none;
  color: inherit;
  opacity: 0.4;
  .short-description:hover & {
    display: inline;
  }
  &:hover {
    opacity: 1;
    color: var(--color-link);
  }
}
.short-description__space {
  display: inline-block;
  width: 0.5rem;
}
</style>
