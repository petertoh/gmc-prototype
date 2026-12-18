<template>
  <BaseNode
    :link="{ to: url }"
    :node-type="node._type"
    :is-impossible-project="isImpossibleProject"
    :hide-tag="true"
    >{{ title }}</BaseNode
  >
</template>

<script setup lang="ts">
const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)

const props = defineProps<{
  node:
    | NonNullable<ProjectsNetworkQueryResult['categories']>[number]
    | NonNullable<ProjectsNetworkQueryResult['works']>[number]
    | NonNullable<ProjectsNetworkQueryResult['projects']>[number]
    | NonNullable<ProjectsNetworkQueryResult['events']>[number]
    | NonNullable<ProjectsNetworkQueryResult['publications']>[number]
    | NonNullable<ProjectsNetworkQueryResult['thirdPartyWorks']>[number]
    | NonNullable<ProjectsNetworkQueryResult['impossibleProjects']>[number]
}>()

const url = computed(() => {
  const node = props.node
  if (node._type === 'category') return `/works/${node.slug}`
  if (node._type === 'project')
    return `/works/${projectsNetwork?.categories?.find((c) => c._id === node.category?.[0]?._ref)?.slug || 'all'}/${node.slug}`
  if (node._type === 'work') {
    const parentProject = projectsNetwork?.projects?.find((p) =>
      p.works?.some((w) => w._ref === node._id),
    )
    const categorySlug =
      projectsNetwork?.categories?.find((c) =>
        parentProject?.category?.some((cat) => cat._ref === c._id),
      )?.slug || 'all'
    return `/works/${categorySlug}/${parentProject?.slug || 'all'}/${node.slug}`
  }
  if (node._type === 'impossibleProject') {
    return `/impossible-projects/${node.slug}`
  }
  // if (node._type === 'event') {
  //   return `/impossible-projects/events/${node.slug}`
  // }
  // if (node._type === 'publication') {
  //   return `/impossible-projects/publications/${node.slug}`
  // }
  // if (node._type === 'thirdPartyWork') {
  //   return `/impossible-projects/works/${node.slug}`
  // }
  return '#'
})

const title = computed(() =>
  props.node._type === 'category' ? props.node.name : props.node.title,
)
const isImpossibleProject = computed(
  () =>
    props.node._type === 'impossibleProject' ||
    ('isImpossibleProject' in props.node && !!props.node.isImpossibleProject),
)
</script>
