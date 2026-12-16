// Matches the `asset->metadata` part of the `mediaFields` projection in assets/groq/media.ts (every field nullable)
export interface ImageMetadataFields {
  dimensions?: {
    width: number
    height: number
    aspectRatio: number
  } | null
  lqip?: string | null
  palette?: SanityImagePalette | null
}
