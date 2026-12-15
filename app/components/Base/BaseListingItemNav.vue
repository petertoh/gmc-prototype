<template>
  <nav class="list-item-nav">
    <ul class="list-item-nav__list">
      <li v-for="item in items" :key="item.title" class="list-item-nav__item">
        <NuxtLink :to="item.to" class="list-item-nav__link">
          <span v-if="item.tag" class="list-item-nav__tag"
            >{{ item.tag }}:
          </span>
          {{ item.title }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'

defineProps({
  items: {
    type: Array as PropType<
      { title: string; tag?: string; to: RouteLocationRaw }[]
    >,
    default: () => [],
  },
})
</script>

<style scoped>
.list-item-nav__list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.list-item-nav__item {
  padding-left: calc(var(--width-gutter) - var(--width-gutter-small));
  position: relative;
  &:before {
    content: '▪';
    position: absolute;
    left: 0;
    color: var(--color-link);
  }
}
.list-item-nav__tag {
  display: none;
  .list-item-nav__link:hover & {
    display: inline;
    opacity: 0.4;
  }
}
</style>
