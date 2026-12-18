import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { blockContentFields } from './portableText'

export const biographyQuery = defineQuery(`
*[_type == "biography"][0]{
  title,
  shortDescription,
  bio[]{${blockContentFields}},
  media[]{${mediaFields}},
}`)
