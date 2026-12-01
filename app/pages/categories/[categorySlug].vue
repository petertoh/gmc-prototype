<script setup lang="ts">
const route = useRoute()
const categorySlug = route.params.categorySlug as string
const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)
const title = computed(
  () =>
    projectsNetwork?.categories?.find(
      (category) => category.slug === categorySlug,
    )?.name || '',
)
</script>

<template>
  <div>{{ title }}</div>
</template>
