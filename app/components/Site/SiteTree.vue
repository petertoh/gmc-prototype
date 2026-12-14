<script setup lang="ts">
const siteSettings = inject<SiteSettingsQueryResult>('siteSettings')
const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)

// Create nesting here instead of within the query for faster and smaller projectsNetwork fetching.
// Sanity references use _ref to point to the related document's _id,
// so we connect them by matching the _ref with the corresponding _id at each stem in the tree.

const relatedTypeOrder = { event: 0, publication: 1, thirdPartyWork: 2 }

// Start time in ms for sorting; items without a usable date sort last
const startTime = (
  item: { dates: DateFields | null } | { publicationDate: string | null },
) => {
  const start =
    'dates' in item ? normalizeDates(item.dates)?.start : item.publicationDate
  const time = start ? Date.parse(start) : NaN
  return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time
}

// Impossible projects first, then grouped by type, then oldest start first
const allRelatedItems = computed(() =>
  projectsNetwork
    ? [
        ...projectsNetwork.events,
        ...projectsNetwork.publications,
        ...projectsNetwork.thirdPartyWorks,
      ].sort(
        (a, b) =>
          Number(!!b.isImpossibleProject) - Number(!!a.isImpossibleProject) ||
          relatedTypeOrder[a._type] - relatedTypeOrder[b._type] ||
          startTime(a) - startTime(b),
      )
    : [],
)

const getImpossibleProjects = (project: { _id: string }) =>
  projectsNetwork?.impossibleProjects?.filter((item) =>
    item.relatedProjects?.some((proj) => proj._ref === project._id),
  )

const getRelated = (project: { _id: string }) =>
  allRelatedItems.value.filter((item) => {
    if (item.isImpossibleProject) {
      const impossible = getImpossibleProjects(project)
      return impossible?.some(
        (impproj) => item.relatedImpossibleProject?._ref === impproj._id,
      )
    }
    return item.relatedProjects?.some((proj) => proj._ref === project._id)
  })

// Categories in the order set on the works page; any not listed go last, alphabetically
const orderedCategories = computed(() => {
  const order =
    projectsNetwork?.categoriesOrder?.categories?.map((c) => c._ref) ?? []
  const rank = (id: string) => {
    const i = order.indexOf(id)
    return i === -1 ? order.length : i
  }
  return [...(projectsNetwork?.categories ?? [])].sort(
    (a, b) => rank(a._id) - rank(b._id) || a.name.localeCompare(b.name),
  )
})

const tree = computed(() => {
  return orderedCategories.value.map((category) => {
    const categoryProjects =
      projectsNetwork?.projects?.filter((project) =>
        project.category?.some((cat) => cat._ref === category._id),
      ) ?? []

    // Projects listed on the category come first in that order, followed by
    // the rest in their original order
    const projectOrder = category.projects?.map((p) => p._ref) ?? []
    const projectRank = (id: string) => {
      const i = projectOrder.indexOf(id)
      return i === -1 ? projectOrder.length : i
    }
    categoryProjects.sort((a, b) => projectRank(a._id) - projectRank(b._id))

    return {
      base: category,
      projects: categoryProjects.map((project) => {
        const projectWorks = project.works?.flatMap((workRef) => {
          const work = projectsNetwork?.works?.find(
            (work) => work._id === workRef._ref,
          )
          return work ? [work] : []
        })
        return {
          base: project,
          works: projectWorks?.map((work) => {
            return {
              base: work,
              related: getRelated(work),
            }
          }),
          related: getRelated(project),
        }
      }),
    }
  })
})
</script>

<template>
  <nav
    v-if="siteSettings?.navigation?.length && projectsNetwork && tree?.length"
  >
    <ul>
      <li v-for="navItem in siteSettings?.navigation" :key="navItem._key">
        <BaseNode :link="`/${navItem.slug}`" node-type="page">{{
          navItem.title
        }}</BaseNode>

        <ul v-if="navItem.slug === 'works'">
          <li v-for="category in tree" :key="category.base._id">
            <div
              :class="{
                'node-selected':
                  $route.params?.categorySlug === category.base.slug,
              }"
            >
              <BaseNode
                :link="{ to: `/works/${category.base.slug}` }"
                :node-type="category.base._type"
                >{{ category.base.name }}</BaseNode
              >
            </div>

            <ul v-if="category.projects?.length">
              <li v-for="project in category.projects" :key="project.base._id">
                <BaseNode
                  :link="{
                    to: `/works/${category.base.slug}/${project.base.slug}`,
                  }"
                  :node-type="project.base._type"
                  >{{ project.base.title }}</BaseNode
                >

                <ul v-if="project.works?.length">
                  <li v-for="work in project.works" :key="work.base._id">
                    <!-- <ProjectsTreeWorkNode :work="work.base" :inline="true" /> -->
                    <BaseNode
                      :link="{
                        to: `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`,
                      }"
                      :node-type="work.base._type"
                      >{{ work.base.title }}</BaseNode
                    >

                    <ul v-if="work.related?.length">
                      <li
                        v-for="relatedWork in work.related"
                        :key="relatedWork._id"
                      >
                        <BaseNode
                          :link="{
                            to: `/related/${relatedWork._type === 'thirdPartyWork' ? 'works' : `${relatedWork._type}s`}/${relatedWork.slug}`,
                          }"
                          :is-impossible-project="
                            relatedWork.isImpossibleProject || false
                          "
                          :node-type="relatedWork._type"
                          >{{ relatedWork.title }}</BaseNode
                        >
                      </li>
                    </ul>
                  </li>
                </ul>
                <ul v-if="project.related?.length">
                  <li
                    v-for="relatedWork in project.related"
                    :key="relatedWork._id"
                  >
                    <BaseNode
                      :link="{
                        to: `/related/${relatedWork._type === 'thirdPartyWork' ? 'works' : `${relatedWork._type}s`}/${relatedWork.slug}`,
                      }"
                      :is-impossible-project="
                        relatedWork.isImpossibleProject || false
                      "
                      :node-type="relatedWork._type"
                      >{{ relatedWork.title }}</BaseNode
                    >
                  </li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
ul {
  list-style: none;
  padding: 0;
  li & {
    padding-left: 4rem;
  }
}
li {
  padding: 0;
}
</style>
