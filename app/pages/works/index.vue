<template>
  <ViewPage v-if="page">
    <template #section-1>
      <ViewWorks :page="page" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { worksPageQuery } from '~/assets/groq/works'

const { data: page } = useSanityQuery<WorksPageQueryResult>(worksPageQuery)
</script>
