<template>
  <div class="map-view">
    <ViewTitle v-if="$route.name === 'home'">
      <NuxtLink to="/works" class="t-heading">
        {{ page?.title }}
      </NuxtLink>
    </ViewTitle>

    <ViewBody v-if="$route.name === 'home' && page?.description">
      <BaseBlocks :blocks="page.description" />
    </ViewBody>

    <div class="map-view__constellation">
      <BasePlaceholder> Projects Constellation Placeholder </BasePlaceholder>
      <!-- <ProjectsConstellation /> -->
    </div>

    <ViewBody v-if="$route.name === 'home' && page?.categories?.length">
      <ul class="map-view__categories">
        <li
          v-for="category in page.categories"
          :key="category._id"
          class="map-view__category"
        >
          <div>{{ category.shortDescription }}</div>
        </li>
      </ul>
    </ViewBody>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: WorksOverviewQueryResult
}>()
</script>

<style scoped>
.map-view {
  flex: 1;
  position: relative;
  /* padding-top: var(--spacing-view-item); */
}

.map-view__constellation {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  padding: var(--width-gutter-small);
  display: flex;
  align-items: center;
  justify-content: center;
}
.map-view__categories {
  list-style: none;
  padding: 0 0 0 1rem;
  margin: 0;
  display: none;
}

.map-view__category {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
}

.map-view__category-tag {
  display: none;
  .map-view__category-link:hover & {
    display: inline;
    opacity: 0.4;
  }
}
</style>
