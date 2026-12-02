import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const exploreQuery = defineQuery(`*[_type == "explore"][0]{
  title,
  paths[]->{
    _id,
    title,
    text,
    image{${mediaFields}},
    classification->{
      _type,
      _id,
    }
  }
}`)
