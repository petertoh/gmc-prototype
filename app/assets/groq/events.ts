import { datesFields } from './dates'
import { defineQuery } from 'groq'
import { mediaFields } from './media'
import {
  baseEventItemFields,
  eventItemFields,
  relatedItemsSubquery,
} from './relatedItemFields'

export const eventNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  isImpossibleProject,
  relatedImpossibleProject,
  relatedProjects
`

export const eventsQuery = defineQuery(
  `*[_type == "event" && defined(dates) && (dates.startTime >= now() || dates.endTime >= now())]{${eventItemFields}}`,
)

export const eventsPageQuery = defineQuery(`*[_type == "eventsPage"][0]{title}`)

export const eventQuery =
  defineQuery(`*[_type == "event" && slug.current == $slug][0]{
    ${baseEventItemFields},
    media[]{${mediaFields}},
    relatedImpossibleProject->{
      "related": ${relatedItemsSubquery}
    },
    relatedProjects
  }`)
