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
      <ViewRelatedWork :related-work="relatedWork" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { thirdPartyWorkQuery } from '~/assets/groq/work'

const { data: relatedWork } = await useSanityQuery<ThirdPartyWorkQueryResult>(
  thirdPartyWorkQuery,
  {
    slug: useRoute().params.relatedWorkSlug,
  },
)

const { relatedEvents, relatedPublications, relatedWorks } = useRelatedItems(
  () =>
    relatedWork.value?.isImpossibleProject
      ? relatedWork.value.relatedImpossibleProject?.related
      : [],
  () => relatedWork.value?._id,
)
</script>
