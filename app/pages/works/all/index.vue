<template>
  <ViewPage>
    <template #section-1>
      <ViewCategory
        v-for="category in categories"
        :key="category._id"
        :category="category"
        is-section
      />
    </template>
  </ViewPage>
</template>

<script setup lang="ts">
import { allCategoriesQuery } from '~/assets/groq/categories'

const { data: categories } =
  useSanityQuery<AllCategoriesQueryResult>(allCategoriesQuery)
</script>
