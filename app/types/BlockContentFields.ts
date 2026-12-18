// Matches the `blockContentFields` projection in assets/groq/portableText.ts,
// as spread into a rich text array field (e.g. `description[]{${blockContentFields}}`).
// Used for every "description"/"blockContent" field across the schema (see
// descriptionType.ts and contentType.ts in the studio), since all of them resolve
// `internalLink` annotations the same way.
export type BlockContentFields = Array<{
  _key: string
  _type: 'block'
  style?: string
  listItem?: never
  level?: number
  children?: Array<{
    _key: string
    _type: 'span'
    text?: string
    marks?: string[]
  }>
  markDefs?: Array<
    | { _type: 'link'; _key: string; href?: string }
    | InternalLinkMarkDef
  > | null
}>
