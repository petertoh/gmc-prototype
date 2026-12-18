import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { workCardFields } from './work'
import { relatedItemsSubquery } from './relatedItemFields'
import { blockContentFields } from './portableText'

// node fields needed for constellation and tree
export const projectNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  category,
  works[]{_ref}
`

export const projectCardFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  shortDescription,
  media[0]{${mediaFields}},
  (media == null || count(media[_type == "imageWithCaption"]) == 0) => {
    works[]->{
      media[_type == "imageWithCaption"][0]{${mediaFields}}
    }
  },
  "worksCount": count(works)
`

export const baseProjectFields = `
  _id,
  _type,
  category[]->{
    _key,
    _type,
    name,
    "slug": slug.current
  },
  title,
  "slug": slug.current,
  dates{${datesFields}},
  description[]{${blockContentFields}},
  media[]{${mediaFields}}
`

export const projectQuery = defineQuery(`
  *[_type == "project" && slug.current == $slug][0]{
    ${baseProjectFields},
    works[]->{
      ${workCardFields},
      workForm[]->{
        _id,
        name,
        "slug": slug.current
      },
    },
    "related": ${relatedItemsSubquery},
    "impossibleProjects": *[_type == "impossibleProject" && references(^._id)]{
      _id,
      title,
      "slug": slug.current,
      "related": ${relatedItemsSubquery}
    }
  }
`)
