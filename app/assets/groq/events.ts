import { datesFields } from './dates'
import { defineQuery } from 'groq'

export const eventNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  isImpossibleProject,
  relatedProjects,
  relatedWorks
`

export const eventItemFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  venue->{name, location, link},
  description,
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
  `*[_type == "event" && defined(dates) && (dates.startTime >= now() || dates.endTime >= now())]{${eventItemFields}}`,
)

export const currentEventsQuery = defineQuery(
  `*[_type == "event" && defined(dates) && (dates.startTime >= now() || dates.endTime >= now())]{${eventItemFields}}`,
)
