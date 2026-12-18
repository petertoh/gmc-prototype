<template>
  <div>
    <ViewSection v-if="upcomingPrograms.length > 0 || pastPrograms.length > 0">
      <ViewTitle>
        <NuxtLink v-if="$route.name === 'home'" to="/events">
          Programs
        </NuxtLink>
        <span v-else>Programs</span>
      </ViewTitle>
      <ViewBody>
        <BaseListing v-for="program in upcomingPrograms" :key="program._id">
          <ViewRelatedEventsItem label="Upcoming" :event="program" />
        </BaseListing>
        <template v-if="showPastExhibitions && pastPrograms.length > 0">
          <BaseListing v-for="program in pastPrograms" :key="program._id">
            <ViewRelatedEventsItem label="Past" :event="program" />
          </BaseListing>
        </template>
      </ViewBody>
    </ViewSection>

    <ViewSection
      v-if="[...onViewExhibitions, ...upcomingExhibitions].length > 0"
    >
      <ViewTitle>
        <NuxtLink v-if="$route.name === 'home'" to="/events">
          Exhibitions
        </NuxtLink>
        <span v-else>Exhibitions</span>
      </ViewTitle>
      <ViewBody>
        <BaseListing>
          <ViewRelatedEventsItem
            v-for="exhibition in onViewExhibitions"
            :key="exhibition._id"
            label="On View"
            :event="exhibition"
          />
          <ViewRelatedEventsItem
            v-for="exhibition in upcomingExhibitions"
            :key="exhibition._id"
            :event="exhibition"
            label="Upcoming"
          />
          <template v-if="showPastExhibitions && pastExhibitions.length > 0">
            <ViewRelatedEventsItem
              v-for="exhibition in pastExhibitions"
              :key="exhibition._id"
              :event="exhibition"
              label="Past"
            />
          </template>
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

    <ViewSection v-if="works?.length">
      <BaseListingItemLabel>Works</BaseListingItemLabel>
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
    { _type: 'thirdPartyWork' }
  >[]
  showPastExhibitions?: boolean
  isEventsPage?: boolean
  pageTitle?: string
}>()

const eventsSorted = computed(
  () =>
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
    }) ?? [],
)

// Whether the event's start or end is already behind us. A missing end (e.g. a
// single-time event) falls back to the start.
const hasPassed = (event: any, edge: 'start' | 'end') => {
  const dates = event.dates
  const pick = (end?: string | null, start?: string | null) =>
    (edge === 'end' ? end : null) || start
  switch (dates?.dateFormat) {
    case 'dateTime': {
      const value = pick(dates.endTime, dates.startTime)
      return !value || Date.parse(value) < Date.now()
    }
    case 'date': {
      const value = pick(dates.endDate, dates.startDate)
      return !value || value < new Date().toISOString()
    }
    case 'year': {
      const value = pick(dates.endYear, dates.startYear)
      return !value || value < new Date().toISOString()
    }
    default:
      return true
  }
}

const isPast = (event: any) => hasPassed(event, 'end')

const hasStarted = (event: any) => hasPassed(event, 'start')

const upcomingPrograms = computed(() =>
  eventsSorted.value?.filter(
    (event) => event.eventType !== 'exhibition' && !isPast(event),
  ),
)

const pastPrograms = computed(() =>
  eventsSorted.value?.filter(
    (event) => event.eventType !== 'exhibition' && isPast(event),
  ),
)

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
