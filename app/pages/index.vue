<script setup lang="ts">
import { biographyQuery } from '~/assets/groq/biography'
import { exploreQuery } from '~/assets/groq/explore'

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
  await useSanityQuery<BiographyQueryResult>(biographyQuery)
</script>

<template>
  <ViewExplore v-if="isExplore" :data="exploreData" />

  <ViewPage v-else>
    <h1 class="visually-hidden">Home</h1>

    <div class="home">
      <ViewTitle>{{ biography?.title }}</ViewTitle>
      <ViewBody>
        <BaseBlocks :blocks="biography?.intro || undefined" />
      </ViewBody>
    </div>

    <template #extras>
      <div class="extras-content">
        <ViewTitle>Current & Upcoming</ViewTitle>
      </div>
    </template>
  </ViewPage>
</template>
