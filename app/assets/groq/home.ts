import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const homePageQuery = defineQuery(`*[_type == "homePage"][0]{
  sections[]{
    _key,
    section->{
      title,
      "slug": slug.current,
      media[0...2]{
        ${mediaFields}
      },
      shortDescription
    },
    heading,
    media[0...2]{
      ${mediaFields}
    }
  }
}`)
