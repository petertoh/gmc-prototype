<template>
  <div class="map-view">
    <NuxtLink
      v-if="$route.name !== 'works'"
      to="/works"
      class="map-view__link"
      aria-label="All categories"
    >
      <ProjectsConstellationMini />
    </NuxtLink>
    <span v-else class="map-view__link map-view__link--active">
      <ProjectsConstellationMini />
    </span>

    <!-- <span v-else class="t-heading">{{ page?.title }}</span>

      <template
        v-if="String($route.name).includes('works-categorySlug-projectSlug')"
      >
        <NuxtLink
          :to="`/works/${$route.params.categorySlug}`"
          class="t-heading"
        >
          / Category
        </NuxtLink>
      </template>

      <template
        v-if="$route.name === 'works-categorySlug-projectSlug-workSlug'"
      >
        <NuxtLink
          :to="`/works/${$route.params.categorySlug}/${$route.params.projectSlug}`"
          class="t-heading"
        >
          / Project
        </NuxtLink>
      </template> -->

    <!-- <ViewBody
      v-if="
        ['home', 'works'].includes(String($route.name)) && page?.description
      "
    >
      <BaseBlocks :blocks="page.description" />
    </ViewBody> -->

    <div class="map-view__constellation">
      <!-- <BasePlaceholder> Projects Constellation Placeholder </BasePlaceholder> -->
      <ProjectsConstellation />
    </div>

    <!-- <ViewBody v-if="$route.name === 'home' && page?.categories?.length">
      <ul class="map-view__categories">
        <li
          v-for="category in page.categories"
          :key="category._id"
          class="map-view__category"
        >
          <div>{{ category.shortDescription }}</div>
        </li>
      </ul>
    </ViewBody> -->
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: WorksOverviewQueryResult
}>()
</script>

<style scoped>
.map-view {
  /* flex: 1; */
  position: sticky;
  top: calc(63.08px + var(--spacing-view-item));
  /* padding-top: var(--spacing-view-item); */
}

.map-view__link {
  display: block;
  width: 1.5em;
  margin-left: var(--width-gutter);
  margin-bottom: var(--spacing-view-item);
  &.map-view__link--active {
    opacity: 0;
  }
}

.map-view__constellation-container {
  padding: 0 var(--width-gutter-small);
  margin-top: var(--spacing-view-item);
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-view__constellation {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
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
