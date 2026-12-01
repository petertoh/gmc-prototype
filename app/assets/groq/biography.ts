import { defineQuery } from 'groq'

export const biographyQuery = defineQuery(`
*[_type == "biography"][0]{
  title,
  intro,
  bio
}
`)
