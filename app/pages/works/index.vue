<template>
  <div>
    <h1>Works</h1>
    <ul>
      <li v-for="category in categories" :key="category._id">
        <NuxtLink :to="`/works/${category.slug}`">{{ category.name }}</NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup>
import { categoriesQuery } from '~/assets/groq/categories'

const { data: categories } =
  useSanityQuery<CategoriesQueryResult>(categoriesQuery)
</script>

<style></style>
