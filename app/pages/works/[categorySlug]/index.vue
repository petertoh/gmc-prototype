<template>
  <div>{{ title }}</div>
</template>

<script setup lang="ts">
import { categoryQuery } from '~/assets/groq/categories'

const route = useRoute()
const categorySlug = route.params.categorySlug as string

const { data: category } = useSanityQuery<Category[]>(categoryQuery, {
  slug: categorySlug,
})
const title = computed(() => category.value?.[0]?.name || '')
</script>
