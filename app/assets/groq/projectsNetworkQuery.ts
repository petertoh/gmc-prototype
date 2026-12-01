// import { personFields } from './personFields'
import { defineQuery } from 'groq'
import { projectFields } from './works'
import { categoryFields } from './categories'

export const projectsNetworkQuery = defineQuery(`{
    "categories": *[_type == "category"]{${categoryFields}},
    "projects": *[_type == "project"]{${projectFields}}
  }`)
