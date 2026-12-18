import { datesFields } from './dates'
import { blockContentFields } from './portableText'

// Shared item fields for events, publications and related projects.
// Keep this module free of imports from the other query files to avoid circular dependencies.

const itemRelatedProjectsFields = `
  relatedProjects[]->{
    _id,
    _type,
    title,
    "slug": slug.current,
    category[0]->{"slug": slug.current}
  }
`

export const baseEventItemFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  venue->{name, location, link},
  description[]{${blockContentFields}},
  link,
  isImpossibleProject
`

export const eventItemFields = `
  ${baseEventItemFields},
  ${itemRelatedProjectsFields}
`

export const basePublicationItemFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  publicationDate,
  publisher[]->{
    _id,
    name,
    "slug": slug.current,
    link
  },
  link,
  isImpossibleProject
`

export const publicationItemFields = `
  ${basePublicationItemFields},
  ${itemRelatedProjectsFields}
`

export const thirdPartyWorkItemFields = `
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
  relatedImpossibleProject,
  ${itemRelatedProjectsFields}
`

// Everything that references the current document (use inside a projection or at the top level)
export const relatedItemsSubquery = `*[(_type == "event" || _type == "publication" || _type == "thirdPartyWork") && references(^._id)]{
  (_type == "event") => {${eventItemFields}},
  (_type == "publication") => {${publicationItemFields}},
  (_type == "thirdPartyWork") => {${thirdPartyWorkItemFields}}
}`

export const thirdPartyWorkNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  artist[]->{name},
  dates{${datesFields}},
  workForm,
  isImpossibleProject,
  relatedImpossibleProject,
  relatedProjects
`
