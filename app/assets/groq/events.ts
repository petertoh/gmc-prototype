import { datesFields } from './dates'
import { personFields } from './person'
import { defineQuery } from 'groq'

export const eventFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  venue->{name, location},
  description,
  curator[]->{
    _key,
    ${personFields}
  },
  link,
  isImpossibleProject,
  relatedProjects[]->{
    _key,
    title,
    "slug": slug.current,
    category[0]->{"slug": slug.current},
    isImpossibleProject
  }
`

export const eventsQuery = defineQuery(
  `*[_type == "event" && defined(dates) && (dates.startTime >= now() || dates.endTime >= now())]{${eventFields}}`,
)
