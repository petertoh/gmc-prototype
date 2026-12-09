import { currentEventsQuery, eventItemFields } from './events'
import { publicationsQuery, publicationItemFields } from './publications'
import { datesFields } from './dates'
import { defineQuery } from 'groq'

export const relatedProjectItemFields = `
  _id,
  _type,
  artist[]->{
    _key,
    _type,
    name,
    "slug": slug.current,
    link
  },
  title,
  "slug": slug.current,
  dates{${datesFields}},
  workForm[]->{
    _id,
    _type,
    name,
    "slug": slug.current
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

export const relatedToHomeQuery = defineQuery(`{
  "events": ${currentEventsQuery},
  "publications": ${publicationsQuery}
}`)

export const relatedToProjectQuery =
  defineQuery(`*[(_type == "event" || _type == "publication" || _type == "relatedProject") && references(^._id)]{
    (_type == "event") => {${eventItemFields}},
    (_type == "publication") => {${publicationItemFields}},
    (_type == "relatedProject") => {${relatedProjectItemFields}}
  }`)
