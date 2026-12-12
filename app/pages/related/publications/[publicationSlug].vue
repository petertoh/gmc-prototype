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
      <ViewPublication :publication="publication" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { publicationQuery } from '~/assets/groq/publications'

const { data: publication } = await useSanityQuery<PublicationQueryResult>(
  publicationQuery,
  {
    slug: useRoute().params.publicationSlug,
  },
)

const relatedEvents = computed(
  () =>
    (publication.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter(
        (e) => e._type === 'event' && e._id !== publication.value?._id,
      ) as EventsQueryResult) || [],
)
const relatedPublications = computed(
  () =>
    publication.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'publication') || [],
)
const relatedWorks = computed(
  () =>
    publication.value?.relatedProjects
      ?.map((p) => p.related)
      .flat()
      .filter((e) => e._type === 'relatedProject') || [],
)
</script>
