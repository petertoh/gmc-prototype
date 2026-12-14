<script setup lang="ts">
import { homePageQuery } from '~/assets/groq/home'
import { relatedToHomeQuery } from '~/assets/groq/related'

/**
 * Home page mode
 */
const { data: homeData } = await useSanityQuery<{
  related: RelatedToHomeQueryResult
  page: HomePageQueryResult
}>(`{
  "related": ${relatedToHomeQuery},
  "page": ${homePageQuery}
}`)
</script>

<template>
  <ViewPage>
    <h1 class="visually-hidden">Home</h1>

    <template #section-1>
      <ViewRelated
        v-if="homeData?.related"
        :events="homeData.related.events"
        :publications="homeData.related.publications"
      />
    </template>

    <template #section-2>
      <ViewHomePageSections
        v-if="homeData?.page?.sections"
        :sections="homeData?.page?.sections"
      />
    </template>
  </ViewPage>
</template>
