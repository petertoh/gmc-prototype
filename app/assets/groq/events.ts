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
    category[0]->{"slug": slug.current}
  }
`

export const eventsQuery = defineQuery(
  `*[_type == "event" && defined(dates) && (dates.startTime >= now() || dates.endTime >= now())]{${eventFields}}`,
)

// export const categoryQuery = defineQuery(
//   `*[_type == "category" && slug.current == $slug]{${categoryFields}}`,
// )

// export const categoriesPageQuery = defineQuery(
//   `*[_type == "worksPage"][0]{
//     title,
//     description,
//     categories[]->{
//       _key,
//       name,
//       "slug": slug.current,
//       shortDescription
//     }
//   }`,
// )
