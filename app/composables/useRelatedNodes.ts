export const useUseRelatedNodes = ({
  work,
}: {
  work:
    | ProjectsNetworkQueryResult['works'][number]
    | ProjectsNetworkQueryResult['projects'][number]
    | ProjectsNetworkQueryResult['events'][number]
    | ProjectsNetworkQueryResult['publications'][number]
    | ProjectsNetworkQueryResult['thirdPartyWorks'][number]
}) => {
  const tag = computed(() => {
    const value =
      work._type === 'event'
        ? work.eventType || ''
        : work._type === 'thirdPartyWork'
          ? work.artist?.[0]?.name || ''
          : work._type
    return value.charAt(0).toUpperCase() + value.slice(1)
  })

  const url = computed(() => {
    const relatedPath =
      'isImpossibleProject' in work && work.isImpossibleProject
        ? 'impossible-projects'
        : 'related'
    return (
      `/` +
      `${relatedPath}/${work._type === 'thirdPartyWork' ? 'works' : `${work._type}s`}/${work.slug}`
    )
  })
  return { tag, url }
}
