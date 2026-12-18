<template>
  <ViewPage>
    <template #section-2>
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
