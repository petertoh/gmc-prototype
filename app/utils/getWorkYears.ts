export default function (dates: DateFields | null | undefined): number[] {
  const range = normalizeDates(dates)
  if (!range) return []
  const start = yearOf(range.start, range.format)
  if (start === undefined) return []
  if (range.onGoing) return [start]
  return yearRange(start, yearOf(range.end, range.format))
}
