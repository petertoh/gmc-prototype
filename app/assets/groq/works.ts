import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { blockContentFields } from './portableText'

export const worksOverviewQuery = defineQuery(`
  *[_type == "worksPage"][0]{
    title,
    description[]{${blockContentFields}},
    categories[]->{
      _id,
      name,
      "slug": slug.current,
      shortDescription
    }
  }
`)

export const worksPageQuery = defineQuery(`
  *[_type == "worksPage"][0]{
    title,
    description[]{${blockContentFields}},
    categories[]->{
      _key,
      _id,
      name,
      "slug": slug.current,
      shortDescription,
      image{${mediaFields}},
      "projectsCount": count(*[_type == "project" && references(^._id)])
    }
  }
`)
