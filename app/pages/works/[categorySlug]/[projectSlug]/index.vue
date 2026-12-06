<template>
  <ViewPage>
    <template #section-1>
      <ViewProjectRelated
        :events="project?.related?.filter((e) => e._type === 'event') || []"
        :publications="
          project?.related?.filter((e) => e._type === 'publication') || []
        "
      />
    </template>

    <template #section-2>
      <ViewProject :project="project" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { projectQuery } from '~/assets/groq/works'

const { data: project } = await useSanityQuery<ProjectQueryResult>(
  projectQuery,
  {
    slug: useRoute().params.projectSlug,
  },
)
</script>
