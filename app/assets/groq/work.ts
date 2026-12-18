import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { relatedItemsSubquery } from './relatedItemFields'
import { personFields } from './person'
import { blockContentFields } from './portableText'

// node fields needed for constellation and tree
export const workNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  workForm
`

export const workCategoryFields = `
  _id,
  name,
  "slug": slug.current
`

// reverse lookup for work category (first project, first category)
export const workCategorySubquery = `*[_type == "project" && references(^._id)][0].category[0]->{${workCategoryFields}}`

// // if all categories a work belongs to are needed
// export const workCategoriesSubquery = `*[_type == "project" && references(^._id)].category[]->{${workCategoryFields}}`

export const workCardFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  shortDescription,
  media[_type == "imageWithCaption"][0..2]{${mediaFields}}
`

export const workCardFieldsWithCategory = `
  ${workCardFields},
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
  description[]{${blockContentFields}}
`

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
      },
      "related": ${relatedItemsSubquery}
    },
    "related": ${relatedItemsSubquery}
  }
`)

export const thirdPartyWorkQuery = defineQuery(`
  *[_type == "thirdPartyWork" && slug.current == $slug][0]{
    ${workFields},
    isImpossibleProject,
    relatedImpossibleProject->{
      "related": ${relatedItemsSubquery}
    },
    relatedProjects
  }
`)
