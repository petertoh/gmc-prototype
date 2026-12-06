<script setup lang="ts">
import { biographyIntroQuery } from '~/assets/groq/biography'
import { exploreQuery } from '~/assets/groq/explore'
import { eventsQuery } from '~/assets/groq/events'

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
const { data: biography } =
  await useSanityQuery<BiographyIntroQueryResult>(biographyIntroQuery)
const { data: events } = await useSanityQuery<EventsQueryResult>(eventsQuery)
</script>

<template>
  <ViewExplore v-if="isExplore" :data="exploreData" />

  <ViewPage v-else>
    <h1 class="visually-hidden">Home</h1>

    <template #section-1>
      <ViewRelated :events="events" />
    </template>

    <template #section-2>
      <ViewBiographyIntro :biography="biography" />
    </template>
  </ViewPage>
</template>
