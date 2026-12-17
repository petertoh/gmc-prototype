<template>
  <BaseListingItem
    :label="label"
    :tag="event.eventType"
    :is-impossible="event.isImpossibleProject"
  >
    <BaseListingItemTitle
      :to="
        event.isImpossibleProject
          ? `/impossible-projects/events/${event.slug}`
          : event.link
      "
      :is-impossible="event.isImpossibleProject"
    >
      {{ event.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="event.dates">
      <BaseHoverLabel hoverText="Date">
        <BaseDate :date="event.dates" />
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="event.venue">
      <BaseHoverLabel hoverText="Venue"> {{ event.venue.name }} </BaseHoverLabel
      ><br />
      <BaseHoverLabel hoverText="Location">
        {{ event.venue.location }}
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemNav v-if="event.relatedProjects" :items="relatedTo" />
  </BaseListingItem>
</template>

<script lang="ts" setup>
const props = defineProps<{
  label?: string
  event: EventsQueryResult[number]
}>()

const { relatedTo } = useUseRelatedItemNav({
  relatedProjects: props.event.relatedProjects,
})
</script>

<style></style>
