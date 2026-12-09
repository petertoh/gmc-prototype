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
      <ViewProject :project="project" />
    </template>
  </ViewPage>
</template>

<script lang="ts" setup>
import { projectQuery } from '~/assets/groq/project'

const { data: project } = await useSanityQuery<ProjectQueryResult>(
  projectQuery,
  {
    slug: useRoute().params.projectSlug,
  },
)

const relatedEvents = computed(
  () => project.value?.related?.filter((e) => e._type === 'event') || [],
)
const relatedPublications = computed(
  () => project.value?.related?.filter((e) => e._type === 'publication') || [],
)
const relatedWorks = computed(
  () =>
    project.value?.related?.filter((e) => e._type === 'relatedProject') || [],
)
</script>
