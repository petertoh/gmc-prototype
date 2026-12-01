<script setup lang="ts">
import { biographyQuery } from '~/assets/groq/biography'

const { data: biography } =
  await useSanityQuery<BiographyQueryResult>(biographyQuery)

const isExplore = useState(
  'isExplore',
  () => useRoute().query?.explore === 'true',
)
watchEffect(() => (isExplore.value = useRoute().query?.explore === 'true'))
</script>

<template>
  <ViewPage v-if="!isExplore">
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

  <ViewExplore v-else-if="isExplore" class="explore">
    <h1>Explore</h1>
  </ViewExplore>
</template>
