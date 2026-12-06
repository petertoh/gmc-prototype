<template>
  <div>
    <ViewTitle>Current & Upcoming</ViewTitle>

    <ViewSection>
      <ViewSectionHeading>Programs</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewEventsItem
            v-for="program in programs"
            :key="program._id"
            :event="program"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewSection>
      <ViewSectionHeading>On View</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewEventsItem
            v-for="exhibition in onViewExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewSection>
      <ViewSectionHeading>Upcoming</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewEventsItem
            v-for="exhibition in upcomingExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  events: EventsQueryResult
}>()

const eventsSorted = computed(() =>
  props.events?.sort((a, b) => {
    const aStart = a.dates?.startTime ?? ''
    const bStart = b.dates?.startTime ?? ''
    return aStart.localeCompare(bStart)
  }),
)

const programs = computed(() =>
  eventsSorted.value?.filter((event) => event.eventType !== 'exhibition'),
)
const onViewExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) =>
      event.eventType === 'exhibition' &&
      event.dates?.startTime != null &&
      event.dates.startTime < new Date().toISOString(),
  ),
)
const upcomingExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) =>
      event.eventType === 'exhibition' &&
      event.dates?.startTime != null &&
      event.dates.startTime >= new Date().toISOString(),
  ),
)
</script>

<style></style>
