<template>
  <div class="layout">
    <header class="layout__header">
      <SiteBreadcrumbs />
      <SiteMenu />
    </header>

    <div v-if="$route.name === 'index'" class="layout__explore">
      <slot />
    </div>

    <main v-else class="layout__columns">
      <div class="layout__column">
        <slot name="column-left" />
      </div>
      <div class="layout__column">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
// const isExplore = computed(() => useRoute().query?.explorePath)
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100lvh;
  padding: 0 var(--width-gutter);
}

.layout__header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: #ffffffa6;
  backdrop-filter: blur(8px);
}

.layout__explore {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100lvh;
}

.layout__columns {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 3fr;
}

.layout__column {
  display: flex;
  flex-direction: column;
  overflow-y: auto;

  &:not(:first-child) {
    border-left: 1px solid;
  }
}

/* a {
  text-decoration: none;
  color: inherit;
} */
</style>
