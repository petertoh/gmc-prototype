<script setup lang="ts">
import type { PropType } from 'vue'

const props = defineProps({
  date: {
    type: Object as PropType<DateFields>,
    default: null,
  },
  linkToYear: {
    type: Boolean,
    default: false,
  },
})

const range = computed(() => normalizeDates(props.date))

const linkToYears = computed(() => {
  if (!props.linkToYear) return
  const r = range.value
  if (!r) return
  const start = yearOf(r.start, r.format)
  if (start === undefined) return
  if (r.format === 'dateTime') return { query: { year: String(start) } }
  const end = yearOf(r.end, r.format)
  return { query: { year: end === undefined ? `${start}` : `${start}-${end}` } }
})

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

// Date-only strings are parsed as UTC, so format in UTC to avoid shifting the day
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })

const formatters = {
  year: (value: string) => String(yearOf(value, 'year')),
  date: formatDate,
  dateTime: formatDateTime,
}

const formattedDate = computed(() => {
  const r = range.value
  if (!r) return ''
  const format = formatters[r.format]
  const start = format(r.start)
  if (r.onGoing) return `${start} - Present`
  return r.end ? `${start} - ${format(r.end)}` : start
})
</script>

<template>
  <BaseNode v-if="linkToYears" :link="{ to: linkToYears }" node-type="year">
    <span>{{ formattedDate }}</span>
  </BaseNode>
  <span v-else>{{ formattedDate }}</span>
</template>
