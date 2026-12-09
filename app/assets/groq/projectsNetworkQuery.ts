import { defineQuery } from 'groq'
import {
  projectNodeFields,
  workNodeFields,
  relatedProjectNodeFields,
} from './works'
import { categoryNodeFields } from './categories'
import { eventNodeFields } from './events'
import { publicationNodeFields } from './publications'

export const projectsNetworkQuery = defineQuery(`{
    "categories": *[_type == "category"]{${categoryNodeFields}},
    "projects": *[_type == "project"]{${projectNodeFields}},
    "works": *[_type == "work"]{${workNodeFields}},
    "relatedProjects": *[_type == "relatedProject"]{${relatedProjectNodeFields}},
    "events": *[_type == "event"]{${eventNodeFields}},
    "publications": *[_type == "publication"]{${publicationNodeFields}}
  }`)
