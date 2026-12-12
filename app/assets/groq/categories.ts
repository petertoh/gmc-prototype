import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { projectCardFields } from './project'

export const categoryNodeFields = `
  _id,
  _type,
  name,
  "slug": slug.current
`

export const categoryFields = `
  _id,
  _type,
  name,
  "slug": slug.current,
  description,
  image{${mediaFields}}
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

export const categoryQuery = defineQuery(
  `*[_type == "category" && slug.current == $slug][0]{
    ${categoryFields},
    "projects": ${categoryProjectsFields}
  }`,
)

export const allCategoriesQuery = defineQuery(
  `*[_type == "category"]{
    ${categoryFields},
    "projects": ${categoryProjectsFields}
  }`,
)
