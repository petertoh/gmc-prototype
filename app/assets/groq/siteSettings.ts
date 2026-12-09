import { defineQuery } from 'groq'
import { mediaFields } from './media'

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  title,
  description,
  sharingImage{${mediaFields}},
  navigation[]->{title, _type, _id, "slug": slug.current}
}`)
