<template>
  <div>
    <h1>{{ data?.title }}</h1>
  </div>
</template>

<script lang="ts" setup>
import { aboutPageQuery } from '~/assets/groq/about'

const { data } = await useSanityQuery<AboutPageQueryResult>(aboutPageQuery)
</script>

<style></style>
