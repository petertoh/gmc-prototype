<template>
  <ViewPage>
    <template #section-2>
      <ViewAbout :about="data" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { aboutPageQuery } from '~/assets/groq/about'

const { data } = await useSanityQuery<AboutPageQueryResult>(aboutPageQuery)
</script>

<style></style>
