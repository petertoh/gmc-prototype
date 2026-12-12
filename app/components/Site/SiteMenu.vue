<template>
  <nav class="site-menu">
    <button class="site-menu__toggle" @click="isOpen = !isOpen">
      {{ isOpen ? 'Close' : 'Menu' }}
    </button>
    <NuxtLink
      to="/"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/' }"
      >{{ siteSettings?.title ?? 'Estate of Gordon Matta-Clark' }}</NuxtLink
    >
    <NuxtLink
      v-for="item in siteSettings?.navigation"
      :key="item._id"
      v-show="isOpen"
      :to="`/${item.slug}`"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === `/${item.slug}` }"
      >{{ item.title }}</NuxtLink
    >
  </nav>
</template>

<script lang="ts" setup>
const isOpen = ref(false)

const siteSettings = inject<SiteSettingsQueryResult>('siteSettings')
</script>

<style scoped>
.site-menu {
  padding: 1rem var(--width-gutter);
  display: flex;
  gap: 2rem;
}

.site-menu__toggle {
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  font: inherit;
  color: var(--color-link);
}

.site-menu__link {
  /* font: inherit; */
  color: inherit;
  &:hover {
    color: var(--color-link);
  }
}
</style>
