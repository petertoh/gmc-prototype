import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const biographyQuery = defineQuery(`
*[_type == "biography"][0]{
  title,
  intro,
  bio,
  media[]{${mediaFields}},
}`)

export const biographyIntroQuery = defineQuery(`
*[_type == "biography"][0]{
  title,
  intro,
  media[0...2]{${mediaFields}},
}`)
