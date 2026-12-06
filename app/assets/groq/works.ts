import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { eventFields } from './events'
import { basePublicationFields } from './publications'

const relatedProjectFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[]{${mediaFields}},
  description,
  workForm[]->{
    _id,
    _type,
    name,
    "slug": slug.current,
    description
  },
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions,
  artist[]->{
    _key,
    _type,
    name,
    "slug": slug.current,
    role,
    bio
  },
  isImpossibleProject
`

export const workCategoryFields = `
  _id,
  name,
  "slug": slug.current
`

// reverse lookup for work category (first project, first category)
export const workCategorySubquery = `*[_type == "project" && references(^._id)][0].category[0]->{${workCategoryFields}}`

// if all categories a work belongs to are needed
export const workCategoriesSubquery = `*[_type == "project" && references(^._id)].category[]->{${workCategoryFields}}`

export const baseWorkFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[0..2]{${mediaFields}}
`

export const baseWorkFieldsWithCategory = `
  ${baseWorkFields},
  "category": ${workCategorySubquery}
`

export const workFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[]{${mediaFields}},
  description,
  workForm[]->{
    _id,
    _type,
    name,
    "slug": slug.current,
    description
  },
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions
`

export const baseProjectFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[]{${mediaFields}},
  description,
  workForm[]->{
    _key,
    _id,
    _type,
    name,
    "slug": slug.current,
    description
  },
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions,
  category[]->{
    _key,
    _type,
    name,
    "slug": slug.current
  }
`

export const projectFields = `
  ${baseProjectFields},
  works[]->{
    ${workFields}
  }
`

export const projectQuery = defineQuery(`
  *[_type == "project" && slug.current == $slug][0]{
    ${baseProjectFields},
    works[]->{
      ${baseWorkFields},
      workForm[]->{
        _id,
        name,
        "slug": slug.current
      },
    },
    "related": *[(_type == "event" || _type == "publication" || _type == "relatedProject") && references(^._id)]{
      (_type == "event") => {${eventFields}},
      (_type == "publication") => {${basePublicationFields}},
      (_type == "relatedProject") => {${relatedProjectFields}}
    }
  }
`)

export const worksOverviewQuery = defineQuery(`
  *[_type == "worksPage"][0]{
    title,
    description,
    categories[]->{
      _key,
      name,
      "slug": slug.current,
      shortDescription
    }
  }
`)

export const worksPageQuery = defineQuery(`
  *[_type == "worksPage"][0]{
    title,
    description,
    categories[]->{
      _key,
      _id,
      name,
      "slug": slug.current,
      description,
      image{${mediaFields}}
    }
  }
`)

export const workPageQuery = defineQuery(`
  *[_type == "work" && slug.current == $slug][0]{
    ${workFields},
    "project": *[_type == "project" && references(^._id)]{
      _id,
      title,
      "slug": slug.current,
      category[]->{
        _key,
        name,
        "slug": slug.current
      }
    },
    "related": *[(_type == "event" || _type == "publication" || _type == "relatedProject") && references(^._id)]{
      (_type == "event") => {${eventFields}},
      (_type == "publication") => {${basePublicationFields}},
      (_type == "relatedProject") => {${relatedProjectFields}}
    }
  }
`)
