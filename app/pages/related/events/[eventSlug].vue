<template>
  <ViewPage>
    <template
      v-if="
        relatedEvents.length ||
        relatedPublications.length ||
        relatedWorks.length
      "
      #section-1
    >
      <ViewRelated
        :events="relatedEvents"
        :publications="relatedPublications"
        :works="relatedWorks"
        show-past-exhibitions
      />
    </template>

    <template #section-2>
      <ViewEvent :event="event" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { eventQuery } from '~/assets/groq/events'

const { data: event } = await useSanityQuery<EventQueryResult>(eventQuery, {
  slug: useRoute().params.eventSlug,
})

const { relatedEvents, relatedPublications, relatedWorks } = useRelatedItems(
  () =>
    event.value?.isImpossibleProject
      ? event.value.relatedImpossibleProject?.related
      : [],
  () => event.value?._id,
)
</script>
