<template>
  <div>
    <ViewTitle>Exhibitions</ViewTitle>

    <ViewSection>
      <ViewSectionHeading>Current & Upcoming</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewEventsItem
            v-for="exhibition in currentAndUpcomingExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewSection>
      <ViewSectionHeading>Past</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewEventsItem
            v-for="exhibition in pastExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewTitle>Publications</ViewTitle>

    <ViewSection>
      <ViewBody>
        <BaseListing>
          <ViewPublicationsItem
            v-for="publication in publications"
            :key="publication._id"
            :publication="publication"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  events: EventsQueryResult
  publications: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'publication' }
  >[]
}>()

const eventsSorted = computed(() =>
  props.events?.sort((a, b) => {
    const aStart = a.dates?.startTime ?? ''
    const bStart = b.dates?.startTime ?? ''
    return aStart.localeCompare(bStart)
  }),
)

const isPast = (event: any) =>
  (event.dates?.endTime != null &&
    event.dates.endTime < new Date().toISOString()) ||
  (event.dates?.endDate != null &&
    event.dates.endDate < new Date().toISOString())

const currentAndUpcomingExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) => event.eventType === 'exhibition' && !isPast(event),
  ),
)

const pastExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) => event.eventType === 'exhibition' && isPast(event),
  ),
)
</script>

<style></style>
