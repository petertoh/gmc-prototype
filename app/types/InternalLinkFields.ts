// Matches the `internalLinkToFields` projection in assets/groq/portableText.ts.
// This is what the `to` reference of an `internalLink` annotation resolves to.
export type InternalLinkTarget =
  | { _type: 'category'; _id: string; slug: string | null }
  | {
      _type: 'project'
      _id: string
      slug: string | null
      category?: { slug: string | null } | null
    }
  | {
      _type: 'work'
      _id: string
      slug: string | null
      project?: {
        slug: string | null
        category?: { slug: string | null } | null
      } | null
    }
  | { _type: 'biography'; _id: string }
  | { _type: 'about'; _id: string }
  | { _type: 'contact'; _id: string }

// Matches the `markDefsFields` projection in assets/groq/portableText.ts.
export interface InternalLinkMarkDef {
  _type: 'internalLink'
  _key: string
  to?: InternalLinkTarget | null
}
