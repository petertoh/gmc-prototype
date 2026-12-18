<template>
  <div
    class="layout"
    :class="{
      'layout--impossible': String($route.name).includes(
        'impossible-projects-',
      ),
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
          <slot name="column-left" />
        </div>
        <div class="layout__column">
          <slot />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.layout {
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
}

.layout__column {
  position: relative;
  display: flex;
  flex-direction: column;
  /* overflow-y: auto; */

  &:not(:first-child) {
    border-left: 1px solid;
  }
}

/* a {
  text-decoration: none;
  color: inherit;
} */
</style>
