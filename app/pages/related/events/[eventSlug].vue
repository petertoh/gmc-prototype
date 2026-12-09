<template>
  <ViewPage>
    <template #section-1>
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

const relatedEvents = computed(
  () =>
    (event.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter(
        (e) => e._type === 'event' && e._id !== event.value?._id,
      ) as EventsQueryResult) || [],
)
const relatedPublications = computed(
  () =>
    event.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'publication') || [],
)
const relatedWorks = computed(
  () =>
    event.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'relatedProject') || [],
)
</script>
