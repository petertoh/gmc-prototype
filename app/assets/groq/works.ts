import { mediaFields } from './media'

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
  dates{
    dateFormat,
    startYear,
    endYear,
    onGoing,
    startTime,
    endTime
  },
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
  dates{
    dateFormat,
    startYear,
    endYear,
    onGoing,
    startTime,
    endTime
  },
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

export const projectFields = `
  _id,
  _type,
  title,
  "slug": slug.current,
  dates{
    dateFormat,
    startYear,
    endYear,
    onGoing,
    startTime,
    endTime
  },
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
  category[]->{
    _key,
    _type,
    name,
    "slug": slug.current
  },
  works[]->{
    ${workFields},
    related[]->{
      _key,
      _id,
      _type,
      title,
      "slug": slug.current,
      eventType,
      dates{
        dateFormat,
        startYear,
        endYear,
        onGoing,
        startTime,
        endTime
      },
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
    dates{
      dateFormat,
      startYear,
      endYear,
      onGoing,
      startTime,
      endTime
    },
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
