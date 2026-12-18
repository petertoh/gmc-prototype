import { defineQuery } from 'groq'
import {
  basePublicationItemFields,
  publicationItemFields,
  relatedItemsSubquery,
} from './relatedItemFields'
import { mediaFields } from './media'
import { blockContentFields } from './portableText'

export const publicationNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  publicationDate,
  isImpossibleProject,
  relatedImpossibleProject,
  relatedProjects
`

export const publicationsQuery = defineQuery(
  `*[_type == "publication"]{${publicationItemFields}}`,
)

export const publicationQuery =
  defineQuery(`*[_type == "publication" && slug.current == $slug][0]{
    ${basePublicationItemFields},
    description[]{${blockContentFields}},
    media[]{${mediaFields}},
    relatedImpossibleProject->{
      "related": ${relatedItemsSubquery}
    },
    relatedProjects
  }`)
