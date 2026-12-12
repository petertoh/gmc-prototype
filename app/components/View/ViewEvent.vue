<template>
  <BaseProject v-if="event">
    <ViewTitle component="div">Related Project</ViewTitle>
    <ViewPageTitle type="project">{{ event?.title }}</ViewPageTitle>

    <BaseProjectDetails
      :dates="event?.dates || undefined"
      :details="[{ label: 'Type', value: event.eventType }]"
    />

    <BaseProjectContent>
      <template v-if="event?.description" #description>
        <BaseBlocks :blocks="event.description" />
      </template>
      <template #media-heading> Documentation </template>
      <template #media>
        <ViewBody v-for="figure in event.media" :key="figure._key">
          <BaseFigure :image="figure" />
        </ViewBody>
      </template>
    </BaseProjectContent>
  </BaseProject>
</template>

<script lang="ts" setup>
const props = defineProps<{
  event: EventQueryResult | null
}>()
</script>
