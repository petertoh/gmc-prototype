export const mediaFields = `
  asset->{
    _id,
    url,
    metadata{
      dimensions{
        width,
        height
      }
    }
  },
  caption
`
