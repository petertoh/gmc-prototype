export const publicationNodeFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  publicationDate,
  isImpossibleProject,
  relatedProjects,
  relatedWorks
`

export const publicationItemFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  publicationDate,
  publisher[]->{
    _id,
    name,
    "slug": slug.current,
    link
  },
  link,
  isImpossibleProject,
  relatedProjects[]->{
    _id,
    title,
    "slug": slug.current,
    category[0]->{
      "slug": slug.current
    },
    isImpossibleProject
  }
`

export const publicationsQuery = defineQuery(
  `*[_type == "publication"]{${publicationItemFields}}`,
)
