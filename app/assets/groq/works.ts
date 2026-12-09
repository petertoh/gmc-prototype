import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { eventItemFields } from './events'
import { publicationItemFields } from './publications'
import { relatedProjectItemFields, relatedToProjectQuery } from './related'

// node fields needed for constellation and tree
export const projectNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  category
`
export const workNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  workForm
`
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

const relatedProjectFields = `
  ${relatedProjectItemFields},
  media[]{${mediaFields}},
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions,
  description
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

export const workCardFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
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
  description
`

export const projectCardFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  media[0]{${mediaFields}},
  (media == null || count(media[_type == "imageWithCaption"]) == 0) => {
    works[]->{
      media[_type == "imageWithCaption"][0]{${mediaFields}}
    }
  }
`

// Category projects are ordered by the category's `projects` array, followed by
// any referencing projects not placed in that array yet. These must be used
// inside a projection where the current scope is the category.
const unorderedCategoryProjectsFilter = `
  _type == "project"
  && references(^._id)
  && !(_id in coalesce(^.projects[]._ref, []))
`

export const categoryProjectsFields = `[
  ...coalesce(projects[]->{${projectCardFields}}, []),
  ...*[${unorderedCategoryProjectsFilter}]{${projectCardFields}}
]`

const categoryProjectPreviewFields = `
  _id,
  title,
  "slug": slug.current,
  media[0]{${mediaFields}},
  dates{${datesFields}}
`

const categoryProjectPreviews = `[
  ...coalesce(projects[]->{${categoryProjectPreviewFields}}, []),
  ...*[${unorderedCategoryProjectsFilter}]{${categoryProjectPreviewFields}}
][0...2]`

// *[_type == "work" && references(^._id) && count(media[_type == "imageWithCaption"]) > 0][0]{media[_type == "imageWithCaption"][0]{${mediaFields}}}

export const worksOverviewQuery = defineQuery(`
  *[_type == "worksPage"][0]{
    title,
    description,
    categories[]->{
      _id,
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
      image{${mediaFields}},
      "projectPreviews": ${categoryProjectPreviews}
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
      },
      "related": ${relatedToProjectQuery}
    },
    "related": ${relatedToProjectQuery}
  }
`)

export const baseProjectFields = `
  _id,
  _type,
  category[]->{
    _key,
    _type,
    name,
    "slug": slug.current
  },
  title,
  "slug": slug.current,
  dates{${datesFields}},
  description,
  media[]{${mediaFields}}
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
      ${workCardFields},
      workForm[]->{
        _id,
        name,
        "slug": slug.current
      },
    },
    "related": ${relatedToProjectQuery}
  }
`)
