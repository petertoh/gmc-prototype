<template>
  <div class="layout">
    <header class="layout__header">
      <SiteBreadcrumbs />
      <SiteMenu />
    </header>

    <div v-if="isExplore" class="layout__explore">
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
const isExplore = computed(() => useRoute().query?.explore === 'true')
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  height: 100lvh;
  padding: 0 var(--width-gutter);
}

.layout__header {
  position: relative;
  z-index: 10;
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
