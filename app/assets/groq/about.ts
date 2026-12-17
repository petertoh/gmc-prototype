import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const aboutPageQuery = defineQuery(`*[_type == "about"][0]{
  title,
  shortDescription,
  content,
  media[]{${mediaFields}}
}`)
