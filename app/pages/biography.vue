<template>
  <ViewPage>
    <template #section-1>
      <ViewBiography :biography="biography" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { biographyQuery } from '~/assets/groq/biography'

const { data: biography } =
  await useSanityQuery<BiographyQueryResult>(biographyQuery)
</script>

<style></style>
