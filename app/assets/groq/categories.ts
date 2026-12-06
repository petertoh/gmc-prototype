import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { baseProjectFields } from './works'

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
    "projects": *[_type == "project" && references(^._id)]{
      ${baseProjectFields}
    }
  }`,
)

export const allCategoriesQuery = defineQuery(
  `*[_type == "category"]{
    ${categoryFields},
    "projects": *[_type == "project" && references(^._id)]{
      ${baseProjectFields}
    }
  }`,
)
