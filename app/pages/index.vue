<script setup lang="ts">
import { biographyIntroQuery } from '~/assets/groq/biography'
import { exploreQuery } from '~/assets/groq/explore'
import { relatedToHomeQuery } from '~/assets/groq/related'

/**
 * Explore Mode
 */

// query explore page data
const { data: exploreData } =
  await useSanityQuery<ExploreQueryResult>(exploreQuery)

// determine if the current view is the explore view based on the route query
const isExplore = useState(
  'isExplore',
  () => useRoute().query?.explore === 'true',
)
watchEffect(() => (isExplore.value = useRoute().query?.explore === 'true'))

/**
 * Home page mode
 */
const { data: homeData } = await useSanityQuery<{
  related: RelatedToHomeQueryResult
  biography: BiographyIntroQueryResult
}>(`{
  "related": ${relatedToHomeQuery},
  "biography": ${biographyIntroQuery}
}`)
</script>

<template>
  <ViewExplore v-if="isExplore" :data="exploreData" />

  <ViewPage v-else>
    <h1 class="visually-hidden">Home</h1>

    <template #section-1>
      <ViewRelated
        v-if="homeData?.related"
        :events="homeData.related.events"
        :publications="homeData.related.publications"
      />
    </template>

    <template #section-2>
      <ViewBiographyIntro
        v-if="homeData?.biography"
        :biography="homeData?.biography"
      />
    </template>
  </ViewPage>
</template>
