<template>
  <div>
    <ViewTitle :component="isEventsPage ? 'h1' : 'h2'">{{
      isEventsPage && pageTitle ? pageTitle : 'Current & Upcoming'
    }}</ViewTitle>

    <ViewSection v-if="programs.length > 0">
      <ViewSectionHeading>Programs</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewRelatedEventsItem
            v-for="program in programs"
            :key="program._id"
            :event="program"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewSection v-if="onViewExhibitions.length > 0">
      <ViewSectionHeading>On View</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewRelatedEventsItem
            v-for="exhibition in onViewExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <ViewSection v-if="upcomingExhibitions.length > 0">
      <ViewSectionHeading>Upcoming</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewRelatedEventsItem
            v-for="exhibition in upcomingExhibitions"
            :key="exhibition._id"
            :event="exhibition"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>

    <template v-if="publications && publications?.length > 0">
      <ViewTitle>Publications</ViewTitle>

      <ViewSection>
        <ViewBody>
          <BaseListing>
            <ViewRelatedPublicationsItem
              v-for="publication in publications"
              :key="publication._id"
              :publication="publication"
            />
          </BaseListing>
        </ViewBody>
      </ViewSection>
    </template>

    <template v-if="showPastExhibitions && pastExhibitions.length > 0">
      <ViewTitle>Past Exhibitions</ViewTitle>
      <ViewSection v-if="pastExhibitions.length > 0">
        <ViewBody>
          <BaseListing>
            <ViewRelatedEventsItem
              v-for="exhibition in pastExhibitions"
              :key="exhibition._id"
              :event="exhibition"
            />
          </BaseListing>
        </ViewBody>
      </ViewSection>
    </template>

    <ViewSection v-if="works?.length">
      <ViewSectionHeading>Works</ViewSectionHeading>
      <ViewBody>
        <BaseListing>
          <ViewRelatedWorksItem
            v-for="work in works"
            :key="work._id"
            :work="work"
          />
        </BaseListing>
      </ViewBody>
    </ViewSection>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  events: EventsQueryResult
  publications?: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'publication' }
  >[]
  works?: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'relatedProject' }
  >[]
  showPastExhibitions?: boolean
  isEventsPage?: boolean
  pageTitle?: string
}>()

const eventsSorted = computed(() =>
  props.events?.sort((a, b) => {
    let aStart, bStart
    switch (a.dates?.dateFormat) {
      case 'date':
        aStart = a.dates?.startDate ?? ''
        break
      case 'dateTime':
        aStart = a.dates?.startTime ?? ''
        break
      case 'year':
        aStart = a.dates?.startYear ?? ''
        break
      default:
        aStart = ''
        break
    }
    switch (b.dates?.dateFormat) {
      case 'date':
        bStart = b.dates?.startDate ?? ''
        break
      case 'dateTime':
        bStart = b.dates?.startTime ?? ''
        break
      case 'year':
        bStart = b.dates?.startYear ?? ''
        break
      default:
        bStart = ''
        break
    }
    return aStart.localeCompare(bStart)
  }),
)

const programs = computed(() =>
  eventsSorted.value?.filter((event) => event.eventType !== 'exhibition'),
)

const isPast = (event: any) => {
  let end
  switch (event.dates?.dateFormat) {
    case 'date':
      end = event.dates?.endDate ?? ''
      break
    case 'dateTime':
      end = event.dates?.endTime ?? ''
      break
    case 'year':
      end = event.dates?.endYear ?? ''
      break
    default:
      end = ''
      break
  }
  return end != null && end < new Date().toISOString()
}

const hasStarted = (event: any) => {
  let start
  switch (event.dates?.dateFormat) {
    case 'date':
      start = event.dates?.startDate ?? ''
      break
    case 'dateTime':
      start = event.dates?.startTime ?? ''
      break
    case 'year':
      start = event.dates?.startYear ?? ''
      break
    default:
      start = ''
      break
  }
  return start != null && start < new Date().toISOString()
}

const onViewExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) =>
      event.eventType === 'exhibition' && !isPast(event) && hasStarted(event),
  ),
)
const upcomingExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) =>
      event.eventType === 'exhibition' && !isPast(event) && !hasStarted(event),
  ),
)

const pastExhibitions = computed(() =>
  eventsSorted.value?.filter(
    (event) => event.eventType === 'exhibition' && isPast(event),
  ),
)
</script>

<style></style>
