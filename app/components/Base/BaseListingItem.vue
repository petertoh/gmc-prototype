<template>
  <li class="listing-item">
    <article
      class="listing-item__article"
      :class="{ 'listing-item__article--impossible': isImpossible }"
    >
      <div v-if="tag" class="listing-item__tag t-breadcrumb">{{ tag }}:</div>
      <slot />
    </article>
  </li>
</template>

<script setup lang="ts">
defineProps<{
  tag?: string
  isImpossible?: boolean | null
}>()
</script>

<style scoped>
.listing-item {
  padding-bottom: var(--spacing-view-item);
}
/* .listing-item__article--impossible {
  border: 1px solid var(--background-color-impossible);
} */
.listing-item__tag {
  margin: 0 0.25em 0 0;
  text-transform: capitalize;
  display: none;

  .listing-item:hover & {
    display: inline;
    float: left;
    opacity: 0.4;
  }
}
</style>
