import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { blockContentFields } from './portableText'

export const aboutPageQuery = defineQuery(`*[_type == "about"][0]{
  title,
  shortDescription,
  content[]{${blockContentFields}},
  media[]{${mediaFields}}
}`)
