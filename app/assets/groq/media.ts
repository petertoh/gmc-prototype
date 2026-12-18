import { blockContentFields } from './portableText'

export const mediaFields = `
  _key,
  asset->{
    _id,
    url,
    metadata{
      _type,
      dimensions{
        width,
        height,
        aspectRatio
      },
      lqip,
      palette
    }
  },
  caption[]{${blockContentFields}}
`
