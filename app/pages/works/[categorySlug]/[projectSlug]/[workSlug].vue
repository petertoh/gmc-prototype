<template>
  <ViewPage>
    <template #section-1>
      <ViewRelated
        :events="work?.related?.filter((e) => e._type === 'event') || []"
        :publications="
          work?.related?.filter((e) => e._type === 'publication') || []
        "
      />
    </template>

    <template #section-2>
      <!-- <ViewProject :project="project" /> -->
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { workPageQuery } from '~/assets/groq/works'

const { data: work } = await useSanityQuery<WorkPageQueryResult>(
  workPageQuery,
  {
    slug: useRoute().params.workSlug,
  },
)
</script>
