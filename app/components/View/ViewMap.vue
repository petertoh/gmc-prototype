<template>
  <div class="map-view" :class="{ 'map-view--expanded': sized }">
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
      <ProjectsConstellation expandable />
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: WorksOverviewQueryResult
}>()

const expanded = useConstellationExpanded()
// Keeps the expanded sizing until the column has finished shrinking, so the
// map doesn't flash square at full width while collapsing
const sized = ref(expanded.value)
let collapseTimer: ReturnType<typeof setTimeout> | undefined
watch(expanded, (isExpanded) => {
  clearTimeout(collapseTimer)
  if (isExpanded) sized.value = true
  else collapseTimer = setTimeout(() => (sized.value = false), 500)
})
onBeforeUnmount(() => clearTimeout(collapseTimer))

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
  width: 2rem;
  margin-left: var(--width-gutter);
  margin-bottom: var(--spacing-view-item);
  &.map-view__link--active {
    opacity: 0;
  }
}

/* fill the viewport below the header rather than staying square */
.map-view--expanded {
  display: flex;
  flex-direction: column;
  height: calc(100svh - 63.08px - var(--spacing-view-item) * 2);

  & .map-view__constellation {
    flex: 1;
    min-height: 0;
    aspect-ratio: auto;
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
