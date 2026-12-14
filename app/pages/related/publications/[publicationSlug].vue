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

const { relatedEvents, relatedPublications, relatedWorks } = useRelatedItems(
  () =>
    publication.value?.isImpossibleProject
      ? publication.value.relatedImpossibleProject?.related
      : [],
  () => publication.value?._id,
)
</script>
