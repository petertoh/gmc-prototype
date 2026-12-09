import { datesFields } from './dates'
import { mediaFields } from './media'

// Shared item fields for events, publications and related projects.
// Keep this module free of imports from the other query files to avoid circular dependencies.

export const baseEventItemFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  eventType,
  dates{${datesFields}},
  venue->{name, location, link},
  description,
  link,
  isImpossibleProject
`

export const eventItemFields = `
  ${baseEventItemFields},
  relatedProjects[]->{
    _key,
    title,
    "slug": slug.current,
    category[0]->{"slug": slug.current}
  }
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
  relatedProjects[]->{
    _id,
    title,
    "slug": slug.current,
    category[0]->{
      "slug": slug.current
    },
    isImpossibleProject
  }
`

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

// Everything that references the current document (use inside a projection or at the top level)
export const relatedItemsSubquery = `*[(_type == "event" || _type == "publication" || _type == "relatedProject") && references(^._id)]{
  (_type == "event") => {${eventItemFields}},
  (_type == "publication") => {${publicationItemFields}},
  (_type == "relatedProject") => {${relatedProjectItemFields}}
}`

export const relatedProjectNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  workForm,
  isImpossibleProject,
  relatedProjects,
  relatedWorks
`

// export const relatedProjectFields = `
//   ${relatedProjectItemFields},
//   media[]{${mediaFields}},
//   medium[]->{
//     _id,
//     _type,
//     name,
//     "slug": slug.current
//   },
//   dimensions,
//   description
// `
