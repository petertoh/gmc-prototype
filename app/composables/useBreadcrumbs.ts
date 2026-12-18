export default function () {
  const siteSettings = inject<SiteSettingsQueryResult | null>('siteSettings')
  const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
    'projectsNetwork',
  )

  const breadcrumbs = useState<Breadcrumb[]>('breadcrumbs', () => [])

  const router = useRouter()

  function addBreadcrumb(breadcrumb: Breadcrumb) {
    const latest = breadcrumbs.value[0]

    // Skip a breadcrumb that links to the same place as the latest one. Server
    // state is hydrated on the client, so effects that add a breadcrumb would
    // otherwise add it twice on initial load.
    if (
      latest &&
      router.resolve(latest.link).fullPath ===
        router.resolve(breadcrumb.link).fullPath
    )
      return

    breadcrumbs.value = [breadcrumb, ...breadcrumbs.value]
  }

  function getBreadcrumbLinkAndLabel(newRouteObj: ReturnType<typeof useRoute>) {
    let label = ''
    let link = {}
    const newName = newRouteObj.name
    switch (newName) {
      case 'index':
        if (newRouteObj.query.explorePath) break
        label = 'Explore'
        link = { path: '/' }
        break
      case 'home':
        label = 'Home'
        link = { path: '/home' }
        break
      case 'biography':
        label =
          siteSettings?.navigation?.find((item) => item._type === 'biography')
            ?.title || 'Biography'
        link = { path: '/biography' }
        break
      case 'works':
        label =
          siteSettings?.navigation?.find((item) => item._type === 'worksPage')
            ?.title || 'Works'
        link = { path: '/works' }
        break
      case 'events':
        label =
          siteSettings?.navigation?.find((item) => item._type === 'eventsPage')
            ?.title || 'Current & Upcoming'
        link = { path: '/events' }
        break
      case 'about':
        label =
          siteSettings?.navigation?.find((item) => item._type === 'about')
            ?.title || 'About the Estate'
        link = { path: '/about' }
        break
      case 'works-categorySlug': {
        const categoryTitle =
          projectsNetwork?.categories?.find(
            (category) => category.slug === newRouteObj.params.categorySlug,
          )?.name ?? ''
        label = 'Category: ' + categoryTitle
        link = { path: `/works/${newRouteObj.params.categorySlug}` }
        break
      }
      case 'works-categorySlug-projectSlug':
      case 'works-all-projectSlug': {
        const projectTitle =
          projectsNetwork?.projects?.find(
            (project) => project.slug === newRouteObj.params.projectSlug,
          )?.title ?? ''
        label = 'Project: ' + projectTitle
        link = {
          path: `/works/${newRouteObj.params.categorySlug || 'all'}/${newRouteObj.params.projectSlug}`,
        }
        break
      }
      case 'works-categorySlug-projectSlug-workSlug': {
        const workTitle =
          projectsNetwork?.works?.find(
            (work) => work.slug === newRouteObj.params.workSlug,
          )?.title ?? ''
        label = 'Work: ' + workTitle
        link = {
          path: `/works/${newRouteObj.params.categorySlug || 'all'}/${newRouteObj.params.projectSlug}/${newRouteObj.params.workSlug}`,
        }
        break
      }
      case 'related-publications-publicationSlug': {
        const publication = projectsNetwork?.publications?.find(
          (pub) => pub.slug === newRouteObj.params.publicationSlug,
        )
        const publicationTitle = publication?.title ?? ''
        const relatedPath = publication?.isImpossibleProject
          ? 'impossible-projects'
          : 'related'
        label = 'Publication: ' + publicationTitle
        link = {
          path: `/${relatedPath}/publications/${newRouteObj.params.publicationSlug}`,
        }
        break
      }
      case 'related-events-eventSlug': {
        const event = projectsNetwork?.events?.find(
          (event) => event.slug === newRouteObj.params.eventSlug,
        )
        const relatedPath = event?.isImpossibleProject
          ? 'impossible-projects'
          : 'related'
        const eventType = event?.eventType ?? ''
        label =
          eventType.charAt(0).toUpperCase() +
          eventType.slice(1) +
          ': ' +
          (event?.title || '')
        link = {
          path: `/${relatedPath}/events/${newRouteObj.params.eventSlug}`,
        }
        break
      }
      case 'related-works-workSlug': {
        const work = projectsNetwork?.thirdPartyWorks?.find(
          (work) => work.slug === newRouteObj.params.workSlug,
        )
        const relatedPath = work?.isImpossibleProject
          ? 'impossible-projects'
          : 'related'
        label = (work?.artist?.[0]?.name || '') + ': ' + (work?.title ?? '')
        link = {
          path: `/${relatedPath}/works/${newRouteObj.params.workSlug}`,
        }
        break
      }
    }
    return { label, link }
  }

  return {
    projectsNetwork,
    breadcrumbs,
    addBreadcrumb,
    getBreadcrumbLinkAndLabel,
  }
}
