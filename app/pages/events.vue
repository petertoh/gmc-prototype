<template>
  <ViewPage>
    <template #section-1>
      <ViewRelated :events="events" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { eventsQuery } from '~/assets/groq/events'

const { data: events } = await useSanityQuery<EventsQueryResult>(eventsQuery)
</script>

<style></style>
