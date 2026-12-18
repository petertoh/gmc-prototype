// Builds the route for an `internalLink` annotation's resolved `to` target
// (see the `internalLinkToFields` projection in assets/groq/portableText.ts).
// `category`/`project`/`work` routes fall back to "all" for an unknown category,
// matching the fallback used in CardProject.vue/CardWork.vue.
export default function (
  to: InternalLinkTarget | null | undefined,
): string | null {
  if (!to) return null

  switch (to._type) {
    case 'category':
      return to.slug ? `/works/${to.slug}` : null
    case 'project':
      return to.slug
        ? `/works/${to.category?.slug || 'all'}/${to.slug}`
        : null
    case 'work':
      return to.slug && to.project?.slug
        ? `/works/${to.project.category?.slug || 'all'}/${to.project.slug}/${to.slug}`
        : null
    case 'biography':
      return '/biography'
    case 'about':
      return '/about'
    case 'contact':
      return '/contact'
    default:
      return null
  }
}
