import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const categoryFields = `
  _id,
  _type,
  name,
  "slug": slug.current,
  description,
  image{${mediaFields}}
`
export const categoriesQuery = defineQuery(
  `*[_type == "category"]{${categoryFields}}`,
)

export const categoryQuery = defineQuery(
  `*[_type == "category" && slug.current == $slug]{${categoryFields}}`,
)

export const categoriesPageQuery = defineQuery(
  `*[_type == "worksPage"][0]{
    title,
    description,
    categories[]->{
      _key,
      name,
      "slug": slug.current,
      shortDescription
    }
  }`,
)
