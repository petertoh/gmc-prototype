<script setup lang="ts">
const props = defineProps<{
  date: DateFields | null | undefined
  linkToYear: boolean
}>()

const range = computed(() => normalizeDates(props.date))

const linkToYears = computed(() => {
  const r = range.value
  if (!r) return
  const start = yearOf(r.start, r.format)
  if (start === undefined) return
  if (r.format === 'dateTime') return { query: { year: String(start) } }
  if (!props.linkToYear) return
  const end = yearOf(r.end, r.format)
  return { query: { year: end === undefined ? `${start}` : `${start}-${end}` } }
})

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

const formattedDate = computed(() => {
  const r = range.value
  if (!r) return ''
  const format =
    r.format === 'year'
      ? (value: string) => String(yearOf(value, 'year'))
      : formatDateTime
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
