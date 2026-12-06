// Matches the `mediaFields` projection in assets/groq/media.ts (every field nullable)
export interface MediaFields {
  _key?: string | null
  alt?: string | null
  asset?: {
    _id: string
    url: string
    metadata: {
      dimensions: {
        width: number
        height: number
      } | null
      lqip: string | null
      palette: SanityImagePalette | null
    } | null
  } | null
  caption?: Description | null
}
