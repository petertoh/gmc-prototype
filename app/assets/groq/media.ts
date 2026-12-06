export const mediaFields = `
  _key,
  asset->{
    _id,
    url,
    metadata{
      dimensions{
        width,
        height
      },
      lqip,
      palette
    }
  },
  caption
`
