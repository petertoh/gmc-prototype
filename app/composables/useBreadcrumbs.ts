export default function () {
  const breadcrumbs = useState<Breadcrumb[]>('breadcrumbs', () => [])

  function addBreadcrumb(breadcrumb: Breadcrumb) {
    breadcrumbs.value = [breadcrumb, ...breadcrumbs.value]
  }

  return {
    breadcrumbs,
    addBreadcrumb,
  }
}
