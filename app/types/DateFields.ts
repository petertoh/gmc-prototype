// Matches the `dates` projection used in the GROQ queries (every field nullable)
export interface DateFields {
  dateFormat?: 'year' | 'date' | 'dateTime' | null
  startYear?: string | null
  endYear?: string | null
  onGoing?: boolean | null
  startDate?: string | null
  endDate?: string | null
  startTime?: string | null
  endTime?: string | null
}
