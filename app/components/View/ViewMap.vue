<template>
  <div class="map-view">
    <ViewTitle v-if="$route.name === 'index'">{{ page?.title }}</ViewTitle>

    <ViewBody v-if="$route.name === 'index' && page?.description">
      <BaseBlocks :blocks="page.description" />
    </ViewBody>

    <div class="map-view__constellation">
      <BasePlaceholder> Projects Constellation Placeholder </BasePlaceholder>
      <!-- <ProjectsConstellation /> -->
    </div>

    <ViewBody v-if="$route.name === 'index' && page?.categories?.length">
      <ul class="map-view__categories">
        <li v-for="category in page.categories" :key="category._key">
          <NuxtLink
            :to="`/works/${category.slug}`"
            class="map-view__category-link"
          >
            <span class="map-view__category-tag">Category: </span>
            <span>{{ category.name }}</span>
          </NuxtLink>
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
  padding: var(--width-gutter);
  display: flex;
  align-items: center;
  justify-content: center;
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
    color: var(--color-link);
  }
}

.map-view__category-tag {
  display: none;
  .map-view__category-link:hover & {
    display: inline;
    opacity: 0.4;
  }
}
</style>
