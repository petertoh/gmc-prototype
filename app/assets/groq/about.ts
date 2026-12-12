import { defineQuery } from 'groq'

export const aboutPageQuery = defineQuery(`*[_type == "about"][0]{title}`)
