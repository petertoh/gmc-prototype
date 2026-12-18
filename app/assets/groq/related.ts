import { defineQuery } from 'groq'
import { eventsQuery } from './events'
import { publicationsQuery } from './publications'
import { relatedItemsSubquery } from './relatedItemFields'

export const relatedToHomeQuery = defineQuery(`{
  "events": ${eventsQuery}
}`)

export const relatedToProjectQuery = defineQuery(relatedItemsSubquery)
