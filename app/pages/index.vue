<script setup lang="ts">
import { exploreQuery } from '~/assets/groq/explore'

/**
 * Explore Mode
 */

// query explore page data
const sanity = useSanity()
const { data: exploreData } = await useAsyncData<
  ExploreQueryResult,
  unknown,
  ExploreData
>('explore', () => sanity.fetch(exploreQuery), {
  transform: transformExploreData,
})

// // determine if the current view is the explore view based on the route query
// const isExplore = useState('isExplore', () => useRoute().query?.explorePath)
// watchEffect(() => (isExplore.value = useRoute().query?.explorePath))
</script>

<template>
  <ViewExplore v-if="exploreData" :data="exploreData" />
</template>
