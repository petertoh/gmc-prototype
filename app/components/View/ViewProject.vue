<template>
  <BaseProject v-if="project">
    <ViewTitle component="div">Project</ViewTitle>
    <ViewPageTitle type="project">{{ project?.title }}</ViewPageTitle>

    <BaseProjectDetails
      :dates="project?.dates || undefined"
      :details="[{ label: 'Type', value: workForms.join(', ') }]"
    />

    <BaseProjectContent>
      <template v-if="project?.description" #description>
        <BaseBlocks :blocks="project.description" />
      </template>
      <template #media-heading> Works </template>
      <template #media>
        <CardWork
          v-for="work in project.works"
          :key="work._key || work._id"
          :work="work"
        />
      </template>
    </BaseProjectContent>
  </BaseProject>
</template>

<script lang="ts" setup>
const props = defineProps<{
  project: ProjectQueryResult | null
}>()

const workForms = computed(() => [
  ...new Set(
    props.project?.works
      ?.map((work) => work.workForm)
      .flat()
      .map((form) => form?.name)
      .filter(Boolean) || [],
  ),
])
</script>
