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

const { relatedEvents, relatedPublications, relatedWorks } = useRelatedItems(
  () => [
    ...(project.value?.related || []),
    ...(project.value?.impossibleProjects?.flatMap((p) => p.related || []) ||
      []),
  ],
)
</script>
