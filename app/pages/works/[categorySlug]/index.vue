<template>
  <ViewPage>
    <template #section-1>
      <ViewCategory :category="category" />
    </template>
  </ViewPage>
</template>

<script setup lang="ts">
import { categoryQuery } from '~/assets/groq/categories'

const route = useRoute()
const categorySlug = route.params.categorySlug as string

const { data: category } = await useSanityQuery<CategoryQueryResult>(
  categoryQuery,
  {
    slug: categorySlug,
  },
)
</script>
