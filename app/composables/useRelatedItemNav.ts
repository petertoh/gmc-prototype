export const useUseRelatedItemNav = ({
  relatedProjects,
}: {
  relatedProjects:
    | EventsQueryResult[number]['relatedProjects']
    | PublicationsQueryResult[number]['relatedProjects']
    | (NonNullable<ProjectQueryResult>['related'][number] & {
        isImpossibleProject?: boolean
      })['relatedProjects']
}) => {
  const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
    'projectsNetwork',
  )

  const relatedTo = computed(() => {
    const { params } = useRoute()
    const excludedSlugs: string[] = []

    if (params.projectSlug) excludedSlugs.push(params.projectSlug as string)

    if (params.workSlug) excludedSlugs.push(params.workSlug as string)

    return (
      relatedProjects
        ?.filter((p) => {
          return !excludedSlugs.includes(p.slug)
        })
        .map((p) => {
          const isProject = '_type' in p && p._type === 'project'
          let to = isProject
            ? `/works/${p.category?.slug || 'all'}/${p.slug}`
            : ''

          if ('_type' in p && p._type === 'work') {
            const parentProject = projectsNetwork?.projects?.find((proj) =>
              proj.works?.some((w) => w._ref === p._id),
            )
            if (parentProject) {
              const category = parentProject.category?.[0]
              const parentCategory =
                category &&
                'slug' in category &&
                typeof category.slug === 'string'
                  ? category.slug || 'all'
                  : 'all'
              to = `/works/${parentCategory}/${p.slug}`
            }
          }

          return {
            title: p.title,
            tag: isProject ? 'Project' : 'Work',
            to,
          }
        }) || []
    )
  })

  return {
    relatedTo,
  }
}
