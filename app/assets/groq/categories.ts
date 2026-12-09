import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { categoryProjectsFields } from './works'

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
