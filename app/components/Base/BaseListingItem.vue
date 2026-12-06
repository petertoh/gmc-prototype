<template>
  <li class="listing-item">
    <article>
      <div v-if="tag" class="listing-item__tag t-breadcrumb">{{ tag }}:</div>
      <slot />
    </article>
  </li>
</template>

<script setup lang="ts">
defineProps<{
  tag?: string
}>()
</script>

<style scoped>
.listing-item {
  padding-bottom: 1.25em;
}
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
