<template>
  <ViewPage>
    <template #section-1>
      <ViewRelated v-if="events" :events="events" is-events-page />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { eventsQuery } from '~/assets/groq/events'

const { data: events } = await useSanityQuery<EventsQueryResult>(eventsQuery)
</script>

<style></style>
