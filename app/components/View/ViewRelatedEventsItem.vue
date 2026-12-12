<template>
  <BaseListingItem
    :tag="event.eventType"
    :is-impossible="event.isImpossibleProject"
  >
    <BaseListingItemTitle
      :to="
        event.isImpossibleProject ? `/related/events/${event.slug}` : event.link
      "
      :is-impossible="event.isImpossibleProject"
    >
      {{ event.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="event.dates">
      <BaseDate :date="event.dates" />
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="event.venue">
      {{ event.venue.name }}<br />
      {{ event.venue.location }}
    </BaseListingItemParagraph>

    <BaseListingItemNav
      v-if="event.relatedProjects"
      :items="
        event.relatedProjects.map((p) => ({
          title: p.title,
          tag: 'Project',
          to: `/works/${p.category?.slug || 'all'}/${p.slug}`,
        }))
      "
    />
  </BaseListingItem>
</template>

<script lang="ts" setup>
defineProps<{
  event: EventsQueryResult[number]
}>()
</script>

<style></style>
