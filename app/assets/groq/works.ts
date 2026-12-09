import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { categoryProjectPreviews } from './categories'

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
