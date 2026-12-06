<template>
  <nav class="site-menu">
    <button class="site-menu__link" @click="isOpen = !isOpen">
      {{ isOpen ? 'Close' : 'Menu' }}
    </button>
    <NuxtLink to="/" class="site-menu__link"
      >Estate of Gordon Matta-Clark</NuxtLink
    >
    <NuxtLink v-show="isOpen" to="/biography" class="site-menu__link"
      >Biography</NuxtLink
    >
    <NuxtLink v-show="isOpen" to="/works" class="site-menu__link"
      >Works</NuxtLink
    >
    <NuxtLink v-show="isOpen" to="/events" class="site-menu__link"
      >Current & Upcoming</NuxtLink
    >
    <NuxtLink v-show="isOpen" to="/about" class="site-menu__link"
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

.site-menu__link {
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  font: inherit;
  &.router-link-exact-active {
    color: var(--color-link);
  }
}
</style>
