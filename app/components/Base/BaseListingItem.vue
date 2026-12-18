<template>
  <li class="listing-item">
    <BaseListingItemLabel v-if="label">{{ label }}</BaseListingItemLabel>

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
  label?: string
  tag?: string
  isImpossible?: boolean | null
}>()
</script>

<style scoped>
.listing-item:not(:has(.listing-item-label)):not(:first-child) {
  margin-top: 1em;
}
/* .listing-item__article--impossible {
  text-shadow: 0 0 4px var(--background-color-node-impossible);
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
