import { defineQuery } from 'groq'
import { mediaFields } from './media'
import { datesFields } from './dates'
import { eventFields } from './events'
import { basePublicationFields } from './publications'

export const workCategoryFields = `
  _id,
  name,
  "slug": slug.current
`

// reverse lookup for work category (first project, first category)
export const workCategorySubquery = `*[_type == "project" && references(^._id)][0].category[0]->{${workCategoryFields}}`

// if all categories a work belongs to are needed
export const workCategoriesSubquery = `*[_type == "project" && references(^._id)].category[]->{${workCategoryFields}}`

export const baseWorkFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[0..2]{${mediaFields}}
`

export const baseWorkFieldsWithCategory = `
  ${baseWorkFields},
  "category": ${workCategorySubquery}
`

export const workFields = `
  _key,
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[]{${mediaFields}},
  description,
  workForm[]->{
    _id,
    _type,
    name,
    "slug": slug.current,
    description
  },
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions
`
export const baseProjectFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{${datesFields}},
  media[]{${mediaFields}},
  description,
  workForm[]->{
    _key,
    _id,
    _type,
    name,
    "slug": slug.current,
    description
  },
  medium[]->{
    _id,
    _type,
    name,
    "slug": slug.current
  },
  dimensions,
  category[]->{
    _key,
    _type,
    name,
    "slug": slug.current
  }
`

export const projectFields = `
  ${baseProjectFields},
  works[]->{
    ${workFields},
    related[]->{
      _key,
      _id,
      _type,
      title,
      "slug": slug.current,
      eventType,
      dates{${datesFields}},
      media[]{${mediaFields}},
      description,
      workForm[]->{
          _id,
          _type,
          name,
          "slug": slug.current,
          description
        },
      medium[]->{
        _id,
        _type,
        name,
        "slug": slug.current
      },
      dimensions,
      artist[]->{
        _key,
        _type,
        name,
        "slug": slug.current,
        role,
        bio
      }
    }
  },
  related[]->{
    _key,
    _id,
    _type,
    title,
    "slug": slug.current,
    eventType,
    dates{${datesFields}},
    media[]{${mediaFields}},
    description,
    workForm[]->{
      _id,
      _type,
      name,
      "slug": slug.current,
      description
    },
    medium[]->{
      _id,
      _type,
      name,
      "slug": slug.current
    },
    dimensions,
    artist[]->{
      _key,
      _type,
      name,
      "slug": slug.current,
      role,
      bio
    }
  }
`

export const projectQuery = defineQuery(`
  *[_type == "project" && slug.current == $slug][0]{
    ${baseProjectFields},
    works[]->{
      _key,
      ${baseWorkFields},
      workForm[]->{
        _id,
        name,
        "slug": slug.current
      },
    },
    "related": *[(_type == "event" || _type == "publication") && references(^._id)]{
      (_type == "event") => {${eventFields}},
      (_type == "publication") => {${basePublicationFields}}
    }
  }
`)

export const worksPageQuery = defineQuery(
  `*[_type == "worksPage"][0]{
    title,
    description,
    categories[]->{
      _key,
      name,
      "slug": slug.current,
      shortDescription
    }
  }`,
)
