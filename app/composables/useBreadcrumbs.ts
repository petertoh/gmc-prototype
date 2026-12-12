export default function () {
  const breadcrumbs = useState<Breadcrumb[]>('breadcrumbs', () => [])

  const router = useRouter()

  // Skip a breadcrumb that links to the same place as the latest one. Server
  // state is hydrated on the client, so effects that add a breadcrumb would
  // otherwise add it twice on initial load.
  function addBreadcrumb(breadcrumb: Breadcrumb) {
    const latest = breadcrumbs.value[0]
    if (
      latest &&
      router.resolve(latest.link).fullPath ===
        router.resolve(breadcrumb.link).fullPath
    )
      return

    breadcrumbs.value = [breadcrumb, ...breadcrumbs.value]
  }

  return {
    breadcrumbs,
    addBreadcrumb,
  }
}
