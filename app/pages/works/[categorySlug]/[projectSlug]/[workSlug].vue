<template>
  <ViewPage>
    <!-- <template #section-1>
      <ViewRelated
        :events="relatedEvents"
        :publications="relatedPublications"
        :works="relatedWorks"
      />
    </template> -->

    <template #section-2>
      <ViewWork :work="work" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { workPageQuery } from '~/assets/groq/work'

const { data: work } = await useSanityQuery<WorkPageQueryResult>(
  workPageQuery,
  {
    slug: useRoute().params.workSlug,
  },
)

// const allRelated = computed(() => [
//   ...(work.value?.project?.map((p) => p.related).flat() || []),
//   ...(work.value?.related || []),
// ])
// const relatedEvents = computed(
//   () => allRelated.value.filter((e) => e._type === 'event') || [],
// )
// const relatedPublications = computed(
//   () => allRelated.value.filter((e) => e._type === 'publication') || [],
// )
// const relatedWorks = computed(
//   () => allRelated.value.filter((e) => e._type === 'thirdPartyWork') || [],
// )
</script>
