<template>
  <div class="map-view">
    <NuxtLink
      v-if="showWorksLink"
      to="/works"
      class="map-view__link"
      aria-label="All categories"
    >
      <ProjectsConstellationMini />
    </NuxtLink>
    <span v-else class="map-view__link map-view__link--active">
      <ProjectsConstellationMini />
    </span>

    <div class="map-view__constellation">
      <!-- <BasePlaceholder> Projects Constellation Placeholder </BasePlaceholder> -->
      <ProjectsConstellation />
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: WorksOverviewQueryResult
}>()

const showWorksLink = computed(
  () => !['home', 'works'].includes(String(useRoute().name)),
)
</script>

<style scoped>
.map-view {
  position: sticky;
  top: calc(63.08px + var(--spacing-view-item));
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
</style>
