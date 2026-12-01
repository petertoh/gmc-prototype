<template>
  <div class="map-view">
    <ViewTitle>{{ page?.title }}</ViewTitle>

    <ViewBody v-if="page?.description">
      <BaseBlocks :blocks="page.description" />
    </ViewBody>

    <div class="map-view__constellation">
      <ProjectsConstellation />
    </div>

    <ViewBody v-if="page?.categories?.length">
      <ul class="map-view__categories">
        <li v-for="category in page.categories" :key="category._key">
          <NuxtLink :to="`/works/${category.slug}`">{{
            category.name
          }}</NuxtLink>
          <div>{{ category.shortDescription }}</div>
        </li>
      </ul>
    </ViewBody>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: CategoriesPageQueryResult
}>()
</script>

<style scoped>
/* .map-view {
} */
.map-view__constellation {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
}
.map-view__categories {
  list-style: none;
  padding: 0 0 0 1rem;
  margin: 0;
}
.map-view__categories li {
  &::before {
    content: '•';
    display: inline-block;
    width: 1em;
    margin-left: -1em;
    color: blue;
  }
}
</style>
