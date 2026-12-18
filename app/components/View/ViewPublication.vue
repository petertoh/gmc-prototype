<template>
  <BaseProject v-if="publication">
    <ViewTitle component="div">Related Project</ViewTitle>
    <ViewPageTitle
      type="publication"
      :is-impossible-project="publication.isImpossibleProject || false"
      >{{ publication?.title }}</ViewPageTitle
    >

    <BaseProjectDetails
      :dates="publication?.dates || undefined"
      :details="[{ label: 'Type', value: 'Publication' }]"
    />

    <BaseProjectContent>
      <template v-if="publication?.description" #description>
        <BaseBlocks :blocks="publication.description" />
      </template>
      <template #media-heading> Documentation </template>
      <template #media>
        <ViewBody v-for="figure in publication.media" :key="figure._key">
          <BaseFigure :image="figure" />
        </ViewBody>
      </template>
    </BaseProjectContent>
  </BaseProject>
</template>

<script lang="ts" setup>
const props = defineProps<{
  publication: PublicationQueryResult | null
}>()
</script>
