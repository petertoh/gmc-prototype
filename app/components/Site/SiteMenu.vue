<template>
  <nav class="site-menu">
    <button class="site-menu__toggle" @click="isOpen = !isOpen">
      {{ isOpen ? 'Close' : 'Menu' }}
    </button>
    <NuxtLink
      to="/"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/' }"
      >Estate of Gordon Matta-Clark</NuxtLink
    >
    <NuxtLink
      v-show="isOpen"
      to="/biography"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/biography' }"
      >Biography</NuxtLink
    >
    <NuxtLink
      v-show="isOpen"
      to="/works"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/works' }"
      >Works</NuxtLink
    >
    <NuxtLink
      v-show="isOpen"
      to="/events"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/events' }"
      >Current & Upcoming</NuxtLink
    >
    <NuxtLink
      v-show="isOpen"
      to="/about"
      class="site-menu__link"
      :class="{ 't-heading': $route.path === '/about' }"
      >About the Estate</NuxtLink
    >
  </nav>
</template>

<script lang="ts" setup>
const isOpen = ref(false)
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
