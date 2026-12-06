export type DateRangeFormat = 'year' | 'date' | 'dateTime'

export interface DateRange {
  format: DateRangeFormat
  start: string
  end?: string
  onGoing: boolean
}

// Reduces the year/date/dateTime variants of `dates` to a single start/end shape
export function normalizeDates(
  dates: DateFields | null | undefined,
): DateRange | null {
  if (!dates) return null
  const onGoing = !!dates.onGoing
  if (dates.dateFormat === 'year' && dates.startYear) {
    return {
      format: 'year',
      start: dates.startYear,
      end: dates.endYear || undefined,
      onGoing,
    }
  }
  if (dates.dateFormat === 'date' && dates.startDate) {
    return {
      format: 'date',
      start: dates.startDate,
      end: dates.endDate || undefined,
      onGoing,
    }
  }
  if (dates.dateFormat === 'dateTime' && dates.startTime) {
    return {
      format: 'dateTime',
      start: dates.startTime,
      end: dates.endTime || undefined,
      onGoing,
    }
  }
  return null
}

// `year` and `date` values start with the year ("2020", "2020-01-01"); `dateTime` values use the local year
export function yearOf(
  value: string | null | undefined,
  format: DateRangeFormat,
): number | undefined {
  if (!value) return undefined
  const year =
    format === 'dateTime' ? new Date(value).getFullYear() : parseInt(value, 10)
  return Number.isNaN(year) ? undefined : year
}

export function yearRange(start: number, end?: number): number[] {
  if (end === undefined) return [start]
  const between = Array.from(
    { length: Math.max(end - start - 1, 0) },
    (_, i) => start + i + 1,
  )
  return [start, ...between, end]
}

// Years only, e.g. "2020", "2020 - 2023" or "2020 - Present"
export function formatYears(dates: DateFields | null | undefined): string {
  const range = normalizeDates(dates)
  if (!range) return ''
  const start = yearOf(range.start, range.format)
  if (start === undefined) return ''
  if (range.onGoing) return `${start} - Present`
  const end = yearOf(range.end, range.format)
  return end === undefined || end === start ? `${start}` : `${start} - ${end}`
}
