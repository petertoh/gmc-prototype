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
      <ViewRelatedWork :related-work="relatedWork" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { relatedWorkQuery } from '~/assets/groq/work'

const { data: relatedWork } = await useSanityQuery<RelatedWorkQueryResult>(
  relatedWorkQuery,
  {
    slug: useRoute().params.relatedWorkSlug,
  },
)

const relatedEvents = computed(
  () =>
    (relatedWork.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter(
        (e) => e._type === 'event' && e._id !== relatedWork.value?._id,
      ) as EventsQueryResult) || [],
)
const relatedPublications = computed(
  () =>
    relatedWork.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'publication') || [],
)
const relatedWorks = computed(
  () =>
    relatedWork.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'relatedProject') || [],
)
</script>
