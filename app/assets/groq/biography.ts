import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const biographyQuery = defineQuery(`
*[_type == "biography"][0]{
  title,
  shortDescription,
  bio,
  media[]{${mediaFields}},
}`)
