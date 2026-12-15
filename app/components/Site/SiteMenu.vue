<template>
  <nav class="site-menu">
    <button class="site-menu__toggle" @click="isOpen = !isOpen">
      {{ isOpen ? 'Close' : 'Menu' }}
    </button>

    <NuxtLink
      v-for="(item, index) in siteSettings?.navigation"
      :key="item._id"
      v-show="isOpen || index === 0"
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
  padding: var(--width-gutter-small) var(--width-gutter);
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
