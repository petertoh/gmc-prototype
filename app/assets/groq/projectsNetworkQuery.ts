import { defineQuery } from 'groq'
import { projectNodeFields } from './project'
import { workNodeFields } from './work'
import { thirdPartyWorkNodeFields } from './relatedItemFields'
import { categoryNodeFields } from './categories'
import { eventNodeFields } from './events'
import { publicationNodeFields } from './publications'

export const projectsNetworkQuery = defineQuery(`{
    "categories": *[_type == "category"]{${categoryNodeFields}},
    "categoriesOrder": *[_type == "worksPage"][0]{categories[]{_ref}},
    "projects": *[_type == "project"]{${projectNodeFields}},
    "works": *[_type == "work"]{${workNodeFields}},
    "impossibleProjects": *[_type == "impossibleProject"]{_id, title, "slug": slug.current, relatedProjects},
    "thirdPartyWorks": *[_type == "thirdPartyWork"]{${thirdPartyWorkNodeFields}},
    "events": *[_type == "event"]{${eventNodeFields}},
    "publications": *[_type == "publication"]{${publicationNodeFields}}
  }`)
