import { mediaFields } from './media'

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
    dimensions,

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
