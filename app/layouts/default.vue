<template>
  <div
    class="layout"
    :class="{
      'layout--impossible': String($route.name).includes(
        'impossible-projects-',
      ),
      'layout--map-expanded': mapExpanded,
    }"
  >
    <header class="layout__header">
      <SiteBreadcrumbs />
      <SiteMenu />
    </header>

    <div v-if="$route.name === 'index'" class="layout__explore">
      <slot />
    </div>

    <main v-else class="layout__main">
      <div
        v-if="
          ['biography', 'events', 'about', 'contact'].includes(
            String($route.name),
          )
        "
        class="layout__page"
      >
        <slot />
      </div>
      <div v-else class="layout__columns">
        <div class="layout__column">
          <div v-if="$slots['column-left']" class="layout__expand t-breadcrumb">
            <button
              type="button"
              class="layout__expand-button"
              :class="{ 'layout__expand-button--graph': !mapExpanded }"
              :aria-expanded="mapExpanded"
              :aria-label="mapExpanded ? 'Collapse map' : 'Expand map'"
              @click="mapExpanded = !mapExpanded"
            >
              <template v-if="mapExpanded">
                <span class="visually-hidden">Collapse</span>
                <span class="layout__expand-button-collapse-icon" />
              </template>
              <ProjectsConstellationOverview v-else />
            </button>
          </div>
          <slot name="column-left" />
        </div>
        <div
          class="layout__column layout__column--content"
          :inert="mapExpanded || undefined"
        >
          <slot />
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
const route = useRoute()
const mapExpanded = useConstellationExpanded()

// navigating (e.g. by picking a node in the expanded map) brings the page back
watch(
  () => route.path,
  () => (mapExpanded.value = false),
)

const collapseOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') mapExpanded.value = false
}
onMounted(() => window.addEventListener('keydown', collapseOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', collapseOnEscape))
</script>

<style scoped>
.layout {
  --duration-map-expand: 0.5s;
  display: flex;
  flex-direction: column;
  min-height: 100lvh;
  padding: 0 var(--width-gutter);
  background-color: var(--background-color);

  &.layout--impossible {
    --background-color: var(--background-color-impossible);
    --background-color-muted: var(--background-color-muted-impossible);
  }
}

.layout__header {
  position: sticky;
  top: 0;
  z-index: 10;
  /* background-color: var(--background-color); */
  /* backdrop-filter: blur(8px); */
  /* border-bottom: 1px solid; */
}

.layout__explore {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100lvh;
}

.layout__main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.layout__columns {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 3fr;
  padding-top: var(--spacing-view-item);
  transition: grid-template-columns var(--duration-map-expand) ease-in-out;

  /* the map takes the whole width; the page content collapses away */
  .layout--map-expanded & {
    grid-template-columns: 1fr 0fr;
  }
}

.layout__column {
  position: relative;
  display: flex;
  flex-direction: column;
  /* overflow-y: auto; */

  /* lets a column shrink below its content so the grid can collapse it */
  min-width: 0;

  &:not(:first-child) {
    border-left: 1px solid;
  }
}

.layout__column--content {
  overflow: hidden;
  /* fades back in as the column widens, hiding its text reflowing */
  transition:
    opacity 0.3s ease-in-out 0.2s,
    border-color var(--duration-map-expand) ease-in-out;

  .layout--map-expanded & {
    border-left-color: transparent;
    opacity: 0;
    /* once collapsed, stop the hidden content from making the page tall */
    max-height: 0;
    visibility: hidden;
    transition:
      opacity 0.2s ease-in-out,
      border-color var(--duration-map-expand) ease-in-out,
      max-height 0s linear var(--duration-map-expand),
      visibility 0s linear var(--duration-map-expand);
  }
}

/* stays at the top of the map column while the map is sticky */
.layout__expand {
  position: sticky;
  top: calc(63.08px + var(--spacing-view-item));
  z-index: 5;
  align-self: flex-end;
  height: 0;
  margin-right: var(--width-gutter-small);
}

.layout__expand-button {
  display: block;
  margin-left: auto;
  /* padding: 0 0.25em; */
  border: none;
  background-color: var(--background-color);
  color: var(--color-link);
  cursor: pointer;
  font-size: inherit;
  font-family: inherit;
  /* border-radius: 1em; */
  width: 2.5rem;
  height: 2.5rem;

  &:hover {
    color: var(--color-text);
  }

  /* collapsed: the button is a picture of the full graph */
  &.layout__expand-button--graph {
    width: 2.5rem;
    padding: 0;
    border: 0;
  }
}

.layout__expand-button-collapse-icon {
  position: relative;
  display: inline-block;
  width: 18px;
  height: 4px;
  background-color: currentColor;
}

/* a {
  text-decoration: none;
  color: inherit;
} */
</style>
