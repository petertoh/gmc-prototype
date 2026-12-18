<template>
  <nav class="site-menu">
    <button class="site-menu__toggle t-heading" @click="isOpen = !isOpen">
      {{ isOpen ? 'Close' : 'Menu' }}
    </button>

    <NuxtLink
      v-for="(item, index) in siteSettings?.navigation"
      :key="item._id"
      v-show="isOpen || index === 0"
      :to="`/${item.slug}`"
      class="site-menu__link t-heading"
    >
      <BaseMenuItemLabel>{{ item.title }}</BaseMenuItemLabel>
    </NuxtLink>
  </nav>
</template>

<script lang="ts" setup>
const isOpen = ref(false)

const siteSettings = inject<SiteSettingsQueryResult>('siteSettings')

// close when navigating to a new route
const route = useRoute()
watch(route, () => {
  isOpen.value = false
})
</script>

<style scoped>
.site-menu {
  padding: 0 var(--width-gutter);
  display: flex;
  gap: 2rem;
}

.site-menu__toggle {
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  font-size: inherit;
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
