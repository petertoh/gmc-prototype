<script setup lang="ts">
const { breadcrumbs } = useBreadcrumbs()
</script>

<template>
  <div v-if="breadcrumbs?.length" class="site-history-list">
    <nav>
      <ul class="site-history-list__list">
        <li
          v-for="(breadcrumb, i) in breadcrumbs"
          :key="i"
          class="site-history-list__item"
        >
          <NuxtLink :to="breadcrumb.link" class="site-history-list__link">
            {{ breadcrumb.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.site-history-list {
  color: var(--background-color);
}
.site-history-list__list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.site-history-list__item {
  padding-left: var(--width-gutter);
  position: relative;
  &:before {
    content: '▪';
    display: inline-block;
    position: absolute;
    left: 0;
  }
}
.site-history-list__link {
  color: var(--background-color);
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
</style>
