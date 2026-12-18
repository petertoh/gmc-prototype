// Shared helpers for resolving the `internalLink` annotation used across the
// "description" and "blockContent" rich text types (see sharedBlocks.ts in the
// studio). Keep this module free of imports from the other query files to
// avoid circular dependencies.

// Data needed to resolve the `to` reference of an `internalLink` annotation into a route,
// for each document type it can point to (category, project, work, biography, about, contact).
export const internalLinkToFields = `
  _type,
  _id,
  "slug": slug.current,
  name,
  title,
  (_type == "project") => {
    "category": category[0]->{"slug": slug.current}
  },
  (_type == "work") => {
    "project": *[_type == "project" && references(^._id)][0]{
      "slug": slug.current,
      "category": category[0]->{"slug": slug.current}
    }
  }
`

export const markDefsFields = `
  markDefs[]{
    ...,
    (_type == "internalLink") => {
      "to": to->{${internalLinkToFields}}
    }
  }
`

// Spread into a rich text array field's projection, e.g.
// `description[]{${blockContentFields}}`, to resolve internalLink annotations.
export const blockContentFields = `
  ...,
  ${markDefsFields}
`
