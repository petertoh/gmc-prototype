<template>
  <BaseProject v-if="relatedWork">
    <ViewTitle component="div">Related Project</ViewTitle>
    <ViewPageTitle type="project">{{ relatedWork?.title }}</ViewPageTitle>

    <BaseProjectDetails
      :dates="relatedWork?.dates || undefined"
      :details="[{ label: 'Type', value: workForms.join(', ') }]"
    />

    <BaseProjectContent>
      <template v-if="relatedWork?.description" #description>
        <BaseBlocks :blocks="relatedWork.description" />
      </template>
      <template #media-heading> Documentation </template>
      <template #media>
        <ViewBody v-for="figure in relatedWork.media" :key="figure._key">
          <BaseFigure :image="figure" />
        </ViewBody>
      </template>
    </BaseProjectContent>
  </BaseProject>
</template>

<script lang="ts" setup>
const props = defineProps<{
  relatedWork: ThirdPartyWorkQueryResult | null
}>()

const workForms = computed(() => [
  ...new Set(
    props.relatedWork?.workForm?.map((form) => form?.name).filter(Boolean) ||
      [],
  ),
])
</script>
