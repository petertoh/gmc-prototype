import { defineQuery } from 'groq'
import {
  basePublicationItemFields,
  publicationItemFields,
  relatedItemsSubquery,
} from './relatedItemFields'
import { mediaFields } from './media'

export const publicationNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  publicationDate,
  isImpossibleProject,
  relatedProjects,
  relatedWorks
`

export const publicationsQuery = defineQuery(
  `*[_type == "publication"]{${publicationItemFields}}`,
)

export const publicationQuery =
  defineQuery(`*[_type == "publication" && slug.current == $slug][0]{
    ${basePublicationItemFields},
    description,
    media[]{${mediaFields}},
    relatedProjects[]->{
      "related": ${relatedItemsSubquery}
    }
  }`)
