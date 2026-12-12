<template>
  <ViewPage>
    <template #section-1>
      <ViewRelated
        v-if="data?.events"
        :events="data.events"
        is-events-page
        :page-title="data.page?.title"
      />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { eventsQuery, eventsPageQuery } from '~/assets/groq/events'

const { data } = await useSanityQuery<{
  page: EventsPageQueryResult
  events: EventsQueryResult
}>(`{
  "page": ${eventsPageQuery},
  "events": ${eventsQuery}
}`)
</script>

<style></style>
