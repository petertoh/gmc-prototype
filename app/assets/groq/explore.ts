import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { blockContentFields } from './portableText'
import {
  workCardFields,
  workCardFieldsWithCategory,
  workCategoryFields,
} from './work'

export const exploreQuery = defineQuery(`*[_type == "explore"][0]{
  title,
  paths[]->{
    _id,
    _type,
    "slug": slug.current,
    text[]{${blockContentFields}},
    image{${mediaFields}},
    classification->{
      _type,
      _id,
    },
    "works": {
      "byProject": *[_type == "project" && (references(^.classification._ref) || _id == ^.classification._ref)]{
        works[]->{
          ${workCardFields},
          "category": ^.category[0]->{
            ${workCategoryFields}
          }
        }
      }.works,
      "byWorkType": *[_type == "work" && ^.classification._ref in workForm[]._ref]{
        ${workCardFieldsWithCategory}
      }
    }
  }
}`)
