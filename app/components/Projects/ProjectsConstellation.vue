<script setup lang="ts">
import type { ProjectsNetworkQueryResult } from '#build/types/sanity-typegen'

type NodeRelationship = {
  ids: string[] // unique identifier for the relationship (from._id and to._id)
  from: { _id: string; _type: string; slug: string; x: number; y: number } // _id of the source node
  to: { _id: string; _type: string; slug: string; x: number; y: number } // _id of the target node
}

type NodeData = {
  _id: string
  _type: string
  slug: string
  x: number
  y: number
}

const data = inject<ProjectsNetworkQueryResult | null>('projectsNetwork')

const categoryWeb = useCategoryWeb()

const projectsConstellation = ref<HTMLDivElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
let CONTEXT: CanvasRenderingContext2D | null = null

const relatedProjects = computed(() => data?.impossibleProjects ?? [])
// all GMC works
// const works = computed<ProjectsNetworkQueryResult['works']>(
//   () => data?.works ?? [],
// )

// // all related works
// const relatedWorks = computed<
//   | NonNullable<
//       NonNullable<
//         ProjectsNetworkQueryResult['projects'][number]['works']
//       >[number]['related']
//     >[number][]
//   | NonNullable<
//       ProjectsNetworkQueryResult['projects'][number]['related']
//     >[number][]
// >(() => {
//   const allWorks: any[] = []
//   data?.projects?.forEach((project) => {
//     // include the project's related works directly
//     if (project.related?.length) {
//       project.related.forEach((relatedWork) => {
//         allWorks.push(relatedWork)
//       })
//     }
//     // include the related works of each work within the project
//     if (project.works?.length) {
//       project.works.forEach((work) => {
//         if (work.related?.length) {
//           work.related.forEach((relatedWork) => {
//             allWorks.push(relatedWork)
//           })
//         }
//       })
//     }
//   })
//   return allWorks
// })

// // extract all years from projects, works, and related works
// const years = computed(() => {
//   const allYears: number[] = []
//   const addYearsFromWork = (w: AnyWorkWithDates) => {
//     const wy = getWorkYears(w.dates)
//     if (wy[0] && !allYears.includes(wy[0])) {
//       allYears.push(...wy)
//     }
//   }
//   data?.projects?.forEach((project) => {
//     addYearsFromWork(project)
//     if (project.related?.length) {
//       project.related.forEach(addYearsFromWork)
//     }
//     if (project.works?.length) {
//       project.works.forEach((work) => {
//         addYearsFromWork(work)
//         if (work.related?.length) {
//           work.related.forEach(addYearsFromWork)
//         }
//       })
//     }
//   })
//   return Array.from(new Set(allYears)).sort((a, b) => a - b)
// })

// // extract all work forms from projects and works
// const workForms = computed<
//   | NonNullable<ProjectsNetworkQueryResult['projects'][number]['workForm']>
//   | NonNullable<
//       ProjectsNetworkQueryResult['projects'][number]['works']
//     >[number]['workForm']
// >(() => {
//   const allWorkForms:
//     | NonNullable<ProjectsNetworkQueryResult['projects'][number]['workForm']>
//     | NonNullable<
//         ProjectsNetworkQueryResult['projects'][number]['works']
//       >[number]['workForm'] = []

//   const addWorkFormsFromWork = (w: AnyWorkWithWorkForm) => {
//     if (w.workForm?.length) {
//       w.workForm.forEach((form) => {
//         if (!allWorkForms.some((f) => f._id === form._id)) {
//           allWorkForms.push(form)
//         }
//       })
//     }
//   }

//   data?.projects?.forEach((project) => {
//     addWorkFormsFromWork(project)
//     if (project.works?.length) {
//       project.works.forEach(addWorkFormsFromWork)
//     }
//   })

//   return allWorkForms
// })

// nodes that are visible
const activeCategories = ref<string[]>([]) // slugs
const activeProjects = ref<string[]>([]) // slugs
const activeWorks = ref<string[]>([]) // slugs
const activeRelatedProjects = ref<string[]>([]) // slugs
// const activeRelatedWorks = ref<string[]>([]) // slugs
// const activeEvents = ref<string[]>([]) // slugs
// const activeYears = ref<number[]>([]) // years
// const activeWorkForms = ref<string[]>([]) // slugs

// canvas lines
const relationships = ref<NodeRelationship[]>([])
const activeRelationships = ref<NodeRelationship[]>([])

const handleClickOnContainer = (event: Event) => {
  // check if the click was on the container itself and not on any node
  if (
    projectsConstellation.value &&
    event.target === projectsConstellation.value
  ) {
    navigateTo({ query: {} })
  }
}

onMounted(() => {
  setTimeout(async () => {
    initNodePositions()
    await initConstellation()
    projectsConstellation.value?.addEventListener(
      'click',
      handleClickOnContainer,
    )
  }, 0)
})
onBeforeUnmount(() => {
  projectsConstellation.value?.removeEventListener(
    'click',
    handleClickOnContainer,
  )
})

watch(() => useRoute().name, filterActiveItems, { immediate: true })
watch(activeRelationships, drawCanvas)

function initNodePositions() {
  const containerDimensions = { width: 0, height: 0 }
  if (projectsConstellation.value) {
    const { width, height } =
      projectsConstellation.value.getBoundingClientRect()
    containerDimensions.width = width
    containerDimensions.height = height
  }
  const nodes = document.querySelectorAll(
    '.projects-constellation__node-container',
  )
  if (!nodes.length) {
    console.log('No nodes found')
    return
  }
  const itemsToPlace = Array.from(nodes)?.map((node) => {
    const { width, height } = node.getBoundingClientRect()
    const nodeType = JSON.parse(
      node.querySelector('[data-node]')?.getAttribute('data-node') || '{}',
    )._type
    return {
      width,
      height,
      node: node as HTMLElement,
      spread: nodeType === 'category',
    }
  })

  generatePositions(containerDimensions, itemsToPlace)
}

type Rect = { x: number; y: number; width: number; height: number }

// How many valid candidate spots a `spread` item samples before taking the best one
const SPREAD_CANDIDATES = 40

// generate non-overlapping random positions for a set of items within a container.
// `spread` items are placed first and take the candidate farthest from everything
// already placed, which pushes them toward the edges.
function generatePositions(
  container: { width: number; height: number },
  items: {
    width: number
    height: number
    node: HTMLElement
    spread?: boolean
  }[],
  maxAttempts = 500,
) {
  const placedItems: Rect[] = []
  // area where two rects overlap (0 when they don't)
  const overlapArea = (rect1: Rect, rect2: Rect) => {
    const width =
      Math.min(rect1.x + rect1.width, rect2.x + rect2.width) -
      Math.max(rect1.x, rect2.x)
    const height =
      Math.min(rect1.y + rect1.height, rect2.y + rect2.height) -
      Math.max(rect1.y, rect2.y)
    return width > 0 && height > 0 ? width * height : 0
  }
  // distance from a rect's center to the nearest already placed rect's center
  const distanceToNearest = (rect: Rect) =>
    Math.min(
      ...placedItems.map((other) =>
        Math.hypot(
          rect.x + rect.width / 2 - (other.x + other.width / 2),
          rect.y + rect.height / 2 - (other.y + other.height / 2),
        ),
      ),
    )

  // sort is stable, so the DOM order is kept within each group
  const orderedItems = [...items].sort(
    (a, b) => Number(!!b.spread) - Number(!!a.spread),
  )

  for (const item of orderedItems) {
    let best: Rect | null = null
    let bestDistance = -1
    // least overlapping spot seen, used when there is no free one
    let fallback: Rect | null = null
    let fallbackOverlap = Infinity
    let candidates = 0
    let attempts = 0

    while (attempts < maxAttempts) {
      attempts++

      // generate random coordinates within the container bounds
      const randomX = Math.floor(Math.random() * (container.width - item.width))
      const randomY = Math.floor(
        Math.random() * (container.height - item.height),
      )

      const newItem = {
        x: randomX,
        y: randomY,
        width: item.width,
        height: item.height,
      }

      // total overlap with already placed items
      const overlap = placedItems.reduce(
        (total, existingItem) => total + overlapArea(newItem, existingItem),
        0,
      )
      if (overlap > 0) {
        if (overlap < fallbackOverlap) {
          fallback = newItem
          fallbackOverlap = overlap
        }
        continue
      }

      candidates++
      if (!item.spread) {
        best = newItem
        break
      }

      const distance = distanceToNearest(newItem)
      if (distance > bestDistance) {
        best = newItem
        bestDistance = distance
      }
      if (candidates >= SPREAD_CANDIDATES) break
    }

    // with no free spot, overlap as little as possible rather than staying at 0,0
    const position = best ?? fallback
    if (position) {
      placedItems.push(position)

      if (item.node) {
        item.node.style.left = `${position.x}px`
        item.node.style.top = `${position.y}px`
      }
    }
  }

  return placedItems
}

async function filterActiveItems(
  newRouteName: ReturnType<typeof useRoute>['name'],
) {
  // active category query
  const newRoute = useRoute()
  if (newRouteName === 'works-categorySlug') {
    filterByCategory(String(newRoute.params.categorySlug))
  } else if (newRouteName === 'works-categorySlug-projectSlug') {
    filterByProject(String(newRoute.params.projectSlug))
  } else if (newRouteName === 'works-categorySlug-projectSlug-workSlug') {
    filterByWork(String(newRoute.params.workSlug))
    // } else if (typeof newQuery.related === 'string') {
    //   filterByRelated(newQuery.related, 'thirdPartyWork')
    // } else if (typeof newQuery.event === 'string') {
    //   filterByRelated(newQuery.event, 'event')
    // } else if (typeof newQuery.year === 'string') {
    //   filterByYear(newQuery.year)
    // } else if (typeof newQuery.workForm === 'string') {
    //   filterByWorkForm(newQuery.workForm)
  } else {
    resetActiveSelections()
  }
  updateActiveRelationships()
}

function filterByCategory(categorySlug: string) {
  const categoryToActivate = data?.categories?.find(
    (cat) => cat.slug === categorySlug,
  )
  if (!categoryToActivate) return

  activeCategories.value = [categorySlug]

  const projectsToActivate =
    data?.projects?.filter((project) =>
      project.category?.some((cat) => cat._ref === categoryToActivate._id),
    ) || []

  // const worksToActivate =
  //   projectsToActivate.flatMap((p) => p.works).filter((work) => !!work) || []

  // const thirdPartyWorksToActivate =
  //   projectsToActivate.flatMap((project) => {
  //     return [
  //       ...(project?.related || []),
  //       ...(project?.works?.flatMap((work) => work.related || []) || []),
  //     ]
  //   }) || []

  // const yearsToActivate = Array.from(
  //   new Set([
  //     ...projectsToActivate.flatMap(
  //       (project) => getWorkYears(project.dates) || [],
  //     ),
  //     // ...worksToActivate.flatMap((work) => getWorkYears(work.dates) || []),
  //     // ...thirdPartyWorksToActivate.flatMap(
  //     //   (work) => getWorkYears(work.dates) || [],
  //     // ),
  //   ]),
  // )

  // const workFormsToActivate = Array.from(
  //   new Set(
  //     [
  //       ...(projectsToActivate.flatMap((p) => p.workForm || []).flat() || []),
  //       // ...worksToActivate.flatMap((work) => work.workForm || []),
  //       // ...thirdPartyWorksToActivate.flatMap((work) => work.workForm || []),
  //     ].map((form) => form.slug),
  //   ),
  // )

  // set state for all active nodes
  activeProjects.value = projectsToActivate.map((project) => project.slug)
  activeWorks.value = []
  activeRelatedProjects.value = []
  // activeRelatedWorks.value = []
  // activeEvents.value = []
  // activeYears.value = yearsToActivate
  // activeWorkForms.value = workFormsToActivate
}

function filterByProject(projectSlug: string) {
  const projectToActivate = data?.projects?.find((p) => p.slug === projectSlug)
  if (!projectToActivate) return

  activeProjects.value = [projectSlug]

  // first go down the tree
  const worksToActivate =
    data?.works?.filter((w) =>
      projectToActivate.works?.some((pw) => pw._ref === w._id),
    ) || []

  const relatedProjectsToActivate =
    relatedProjects.value.filter((p) => {
      return p.relatedProjects?.some((rp) => rp._ref === projectToActivate._id)
    }) || []

  // const yearsToActivate = Array.from(
  //   new Set([
  //     ...(getWorkYears(projectToActivate.dates) || []),
  //     ...(worksToActivate?.flatMap((work) => getWorkYears(work.dates) || []) ||
  //       []),
  //     ...(thirdPartyWorksToActivate?.flatMap(
  //       (work) => getWorkYears(work.dates) || [],
  //     ) || []),
  //     ...(eventsToActivate?.flatMap(
  //       (event) => getWorkYears(event.dates) || [],
  //     ) || []),
  //   ]),
  // )

  // const workFormsToActivate = Array.from(
  //   new Set([
  //     ...(projectToActivate.workForm?.map((form) => form.slug) || []),
  //     ...(worksToActivate?.flatMap(
  //       (work) => work.workForm?.map((form) => form.slug) || [],
  //     ) || []),
  //     ...(thirdPartyWorksToActivate?.flatMap(
  //       (work) => work.workForm?.map((form) => form.slug) || [],
  //     ) || []),
  //   ]),
  // )
  activeWorks.value = worksToActivate.map((work) => work.slug) || []
  activeRelatedProjects.value =
    relatedProjectsToActivate.map((rp) => rp.slug) || []
  // activeRelatedWorks.value =
  //   Array.from(new Set(thirdPartyWorksToActivate.map((work) => work.slug))) ||
  //   []
  // activeEvents.value =
  //   Array.from(new Set(eventsToActivate.map((work) => work.slug))) || []
  // activeYears.value = yearsToActivate
  // activeWorkForms.value = workFormsToActivate

  // now go up the tree
  activeCategories.value =
    data?.categories
      ?.filter((c) =>
        projectToActivate.category?.some((pc) => pc._ref === c._id),
      )
      .map((cat) => cat.slug) || []
}

function filterByWork(workSlug: string) {
  const work = data?.works?.find((w) => w.slug === workSlug)
  if (!work) return

  activeWorks.value = [workSlug]

  // first go down the tree
  // const thirdPartyWorksToActivate =
  //   work.related?.filter((w) => !!w?.slug && w._type === 'thirdPartyWork') || []
  // const relatedEventsToActivate =
  //   work.related?.filter((w) => !!w?.slug && w._type === 'event') || []

  // const yearsToActivate = Array.from(
  //   new Set([
  //     ...(getWorkYears(work.dates) || []),
  //     // ...(thirdPartyWorksToActivate?.flatMap((w) =>
  //     //   w?.dates ? getWorkYears(w.dates) : [],
  //     // ) || []),
  //   ]),
  // )

  // const workFormsToActivate = Array.from(
  //   new Set([
  //     ...(work.workForm?.map((form) => form.slug) || []),
  //     // ...(thirdPartyWorksToActivate?.flatMap(
  //     //   (w) => w.workForm?.map((form) => form.slug) || [],
  //     // ) || []),
  //   ]),
  // )

  // activeRelatedWorks.value = thirdPartyWorksToActivate.map((w) => w?.slug) || []
  // activeEvents.value = relatedEventsToActivate.map((w) => w?.slug) || []
  // activeYears.value = yearsToActivate
  // activeWorkForms.value = workFormsToActivate

  // now go up the tree
  const parentProjects = data?.projects?.filter((p) =>
    p.works?.some((w) => w._ref === work._id),
  )
  if (!parentProjects?.length) return

  activeProjects.value = parentProjects.map((p) => p.slug)
  activeCategories.value =
    data?.categories
      ?.filter((c) =>
        parentProjects
          .flatMap((p) => p.category || [])
          .some((pc) => pc._ref === c._id),
      )
      .map((cat) => cat.slug) || []
}

// function filterByRelated(
//   relatedSlug: string,
//   type: 'thirdPartyWork' | 'event' = 'thirdPartyWork',
// ) {
//   const relatedWork = relatedWorks?.value?.find(
//     (w) => w.slug === relatedSlug && w._type === type,
//   )
//   if (!relatedWork) return

//   if (type === 'event') {
//     activeEvents.value = [relatedSlug]
//   } else {
//     activeRelatedWorks.value = [relatedSlug]
//   }

//   // first go down the tree
//   activeYears.value = getWorkYears(relatedWork.dates) || []
//   activeWorkForms.value = relatedWork.workForm?.map((form) => form.slug) || []

//   // now go up the tree
//   const worksToActivate = works?.value?.filter((w) =>
//     w.related?.some((rw) => rw.slug === relatedWork.slug),
//   )
//   let projectsToActivate = data?.projects?.filter((p) =>
//     p.related?.some((w) => w.slug === relatedWork.slug),
//   )
//   if (worksToActivate?.length) {
//     projectsToActivate = data?.projects?.filter((p) =>
//       p.works?.some((w) => worksToActivate.some((pw) => pw.slug === w.slug)),
//     )
//   }
//   activeWorks.value = worksToActivate?.map((w) => w.slug) || []
//   activeProjects.value = projectsToActivate?.map((p) => p.slug) || []
//   activeCategories.value =
//     projectsToActivate?.flatMap(
//       (p) => p.category?.map((cat) => cat.slug) || [],
//     ) || []
// }

// function filterByYear(year: string) {
//   const yearInt = parseInt(year)
//   if (isNaN(yearInt)) return
//   const yearToActivate = years?.value?.find((y) => y === parseInt(year))
//   if (!yearToActivate) return

//   activeYears.value = [yearToActivate]

//   // go up the tree
//   const thirdPartyWorksToActivate =
//     relatedWorks?.value?.filter(
//       (w) =>
//         w._type === 'thirdPartyWork' &&
//         getWorkYears(w.dates)?.includes(yearToActivate),
//     ) || []
//   const relatedEventsToActivate =
//     relatedWorks?.value?.filter(
//       (w) =>
//         w._type === 'event' && getWorkYears(w.dates)?.includes(yearToActivate),
//     ) || []
//   const worksToActivate =
//     works?.value?.filter(
//       (w) =>
//         getWorkYears(w.dates)?.includes(yearToActivate) ||
//         w.related?.some(
//           (rw) =>
//             rw?.slug &&
//             (thirdPartyWorksToActivate.some((rwa) => rwa.slug === rw.slug) ||
//               relatedEventsToActivate.some((rwa) => rwa.slug === rw.slug)),
//         ),
//     ) || []
//   const projectsToActivate =
//     data?.projects?.filter(
//       (p) =>
//         getWorkYears(p.dates)?.includes(yearToActivate) ||
//         p.works?.some((w) =>
//           worksToActivate.some((wa) => wa.slug === w.slug),
//         ) ||
//         p.related?.some(
//           (rw) =>
//             rw?.slug &&
//             (thirdPartyWorksToActivate.some((rwa) => rwa.slug === rw.slug) ||
//               relatedEventsToActivate.some((rwa) => rwa.slug === rw.slug)),
//         ),
//     ) || []
//   const categoriesToActivate =
//     data?.categories?.filter((c) =>
//       projectsToActivate.some((p) =>
//         p.category?.some((cat) => cat.slug === c.slug),
//       ),
//     ) || []

//   activeRelatedWorks.value = thirdPartyWorksToActivate?.map((w) => w.slug) || []
//   activeEvents.value = relatedEventsToActivate?.map((w) => w.slug) || []
//   activeWorks.value = worksToActivate?.map((w) => w.slug) || []
//   activeProjects.value = projectsToActivate?.map((p) => p.slug) || []
//   activeCategories.value = categoriesToActivate?.map((c) => c.slug) || []
//   activeWorkForms.value = [
//     ...(thirdPartyWorksToActivate?.flatMap(
//       (w) => w.workForm?.map((form) => form.slug) || [],
//     ) || []),
//     ...(relatedEventsToActivate?.flatMap(
//       (w) => w.workForm?.map((form) => form.slug) || [],
//     ) || []),
//     ...(worksToActivate?.flatMap(
//       (w) => w.workForm?.map((form) => form.slug) || [],
//     ) || []),
//     ...(projectsToActivate?.flatMap(
//       (p) => p.workForm?.map((form) => form.slug) || [],
//     ) || []),
//   ]
// }

// function filterByWorkForm(workForm: string) {
//   const workFormToActivate = workForms.value?.find((wf) => wf.slug === workForm)
//   if (!workFormToActivate) return
//   activeWorkForms.value = [workFormToActivate.slug]

//   const thirdPartyWorksToActivate =
//     relatedWorks?.value?.filter((w) =>
//       w.workForm?.some((form) => form.slug === workForm),
//     ) || []
//   const worksToActivate =
//     works?.value?.filter(
//       (w) =>
//         w.workForm?.some((form) => form.slug === workForm) ||
//         w.related?.some((rw) =>
//           thirdPartyWorksToActivate.some((rwa) => rwa.slug === rw.slug),
//         ),
//     ) || []
//   const projectsToActivate =
//     data?.projects?.filter(
//       (p) =>
//         p.workForm?.some((form) => form.slug === workForm) ||
//         p.works?.some((w) =>
//           worksToActivate?.some((wa) => wa.slug === w.slug),
//         ) ||
//         p.related?.some((rw) =>
//           thirdPartyWorksToActivate.some((rwa) => rwa.slug === rw.slug),
//         ),
//     ) || []

//   const yearsToActivate = Array.from(
//     new Set([
//       ...(thirdPartyWorksToActivate?.flatMap((w) =>
//         w?.dates ? getWorkYears(w.dates) : [],
//       ) || []),
//       ...(worksToActivate?.flatMap((w) =>
//         w?.dates ? getWorkYears(w.dates) : [],
//       ) || []),
//       ...(projectsToActivate?.flatMap((p) =>
//         p?.dates ? getWorkYears(p.dates) : [],
//       ) || []),
//     ]),
//   )

//   activeCategories.value =
//     data?.categories
//       ?.filter((c) =>
//         projectsToActivate?.some((p) =>
//           p.category?.some((cat) => cat.slug === c.slug),
//         ),
//       )
//       ?.map((c) => c.slug) || []
//   activeRelatedWorks.value = thirdPartyWorksToActivate?.map((w) => w.slug) || []
//   activeEvents.value = []
//   activeWorks.value = worksToActivate?.map((w) => w.slug) || []
//   activeProjects.value = projectsToActivate?.map((p) => p.slug) || []
//   activeYears.value = yearsToActivate?.map((y) => y) || []
// }

async function initConstellation() {
  setTimeout(async () => {
    // Create a canvas and draw lines connecting all [data-node] elements
    CONTEXT = canvas.value?.getContext('2d') || null
    if (!canvas.value || !CONTEXT) return

    const displayWidth = canvas.value.clientWidth
    const displayHeight = canvas.value.clientHeight

    // Get the device pixel ratio
    const dpr = window.devicePixelRatio || 1

    // 1. Set the internal resolution multiplied by the DPR
    canvas.value.width = displayWidth * dpr
    canvas.value.height = displayHeight * dpr

    // 2. Set the CSS display size to your desired dimensions
    canvas.value.style.width = `${displayWidth}px`
    canvas.value.style.height = `${displayHeight}px`

    // 3. Scale the context so your drawing coordinates remain unchanged
    CONTEXT.scale(dpr, dpr)

    const containerRect = canvas.value.getBoundingClientRect()
    const nodes = Array.from(document.querySelectorAll('[data-node]'))

    const getNodeData = (node: Element) => {
      const data = JSON.parse(node.getAttribute('data-node') || '{}')
      const rect = node.getBoundingClientRect()
      const x = rect.left - containerRect.left + rect.width / 2
      const y = rect.top - containerRect.top + rect.height / 2
      return { data, x, y }
    }

    const addRelationship = (
      fromNodeData: NodeData,
      x: number,
      y: number,
      toNode: Element,
    ) => {
      const { data: toNodeData, x: targetX, y: targetY } = getNodeData(toNode)

      // if (toNodeData._type === 'year') {
      //   toNodeData._id = `${toNodeData.year}`
      //   toNodeData.slug = `${toNodeData.year}`
      // }

      const relationship: NodeRelationship = {
        ids: [fromNodeData._id, toNodeData._id],
        from: {
          _id: fromNodeData._id,
          _type: fromNodeData._type,
          slug: fromNodeData.slug,
          x,
          y,
        },
        to: {
          _id: toNodeData._id,
          _type: toNodeData._type,
          slug: toNodeData.slug,
          x: targetX,
          y: targetY,
        },
      }

      relationships.value.push(relationship)
    }

    nodes.forEach((node) => {
      const { data: nodeData, x, y } = getNodeData(node)

      if (nodeData._type === 'category') {
        const targetNodes = nodes.filter((n) => {
          const nData = JSON.parse(n.getAttribute('data-node') || '{}')
          return (
            nData._type === 'project' &&
            nData.category?.some(
              (
                cat: {
                  _key: string
                } & CategoryReference,
              ) =>
                cat._ref ===
                data?.categories?.find(
                  (c: { slug: string }) => c.slug === nodeData.slug,
                )?._id,
            )
          )
        })

        if (targetNodes?.length === 0) return

        targetNodes.forEach((node) => {
          addRelationship(nodeData, x, y, node)
        })
      } else if (nodeData._type === 'project') {
        const targetNodes = nodes.filter((n) => {
          const nData = JSON.parse(n.getAttribute('data-node') || '{}')
          if (nData._type === 'work') {
            return nodeData.works?.some(
              (work: { _ref: string }) => work._ref === nData._id,
            )
          }
          if (nData._type === 'impossibleProject') {
            return nData.relatedProjects?.some(
              (related: { _ref: string }) => related._ref === nodeData._id,
            )
          }
          return false
          // return (
          //   (['work'].includes(nData._type) &&
          //     nData._type === 'work' &&
          //     nodeData.works?.some((work) => work._id === nData._id)) ||
          //   (nData._type === 'thirdPartyWork' &&
          //     nodeData.related?.some((related) => related._id === nData._id)) ||
          //   (nData._type === 'event' &&
          //     nodeData.related?.some((event) => event._id === nData._id)) ||
          //   (nData._type === 'workForm' &&
          //     nodeData.workForm?.some((form) => form._id === nData._id)) ||
          //   (nData._type === 'year' &&
          //     getWorkYears(nodeData.dates).includes(nData.year))
          // )
        })
        if (targetNodes?.length === 0) return

        targetNodes.forEach((node) => {
          addRelationship(nodeData, x, y, node)
        })
      } else if (nodeData._type === 'work') {
        // const targetNodes = nodes.filter((n) => {
        //   const nData = JSON.parse(n.getAttribute('data-node') || '{}')
        //   return (
        //     (nData._type === 'workForm' &&
        //       nodeData.workForm?.some((form) => form._id === nData._id)) ||
        //     (nData._type === 'thirdPartyWork' &&
        //       nodeData.related?.some((related) => related._id === nData._id)) ||
        //     (nData._type === 'event' &&
        //       nodeData.related?.some((event) => event._id === nData._id)) ||
        //     (nData._type === 'year' &&
        //       getWorkYears(nodeData.dates).includes(nData.year))
        //   )
        // })
        // if (targetNodes?.length === 0) return
        // targetNodes.forEach((node) => {
        //   addRelationship(nodeData, x, y, node)
        // })
      } else if (['thirdPartyWork', 'event'].includes(nodeData._type)) {
        // const targetNodes = nodes.filter((n) => {
        //   const nData = JSON.parse(n.getAttribute('data-node') || '{}')
        //   return (
        //     (nData._type === 'workForm' &&
        //       nData.workForm?.some((form) => form._id === nodeData._id)) ||
        //     (nData._type === 'year' &&
        //       getWorkYears(nodeData.dates).includes(nData.year))
        //   )
        // })
        // if (targetNodes?.length === 0) return
        // targetNodes.forEach((node) => {
        //   addRelationship(nodeData, x, y, node)
        // })
      }
    })

    // Build a fully connected "web": every category gets a line to every other
    // category (one line per pair, no duplicates). This is shown instead of
    // the usual category -> project lines when all categories are visible and
    // none of them are filtered down to projects/works (see
    // updateActiveRelationships).
    const categoryNodes = nodes.filter(
      (n) =>
        JSON.parse(n.getAttribute('data-node') || '{}')._type === 'category',
    )
    // Share the category positions so the mini copy has the same shape
    categoryWeb.value = {
      points: categoryNodes.map((n) => {
        const { x, y } = getNodeData(n)
        return { x: x / displayWidth, y: y / displayHeight }
      }),
      aspectRatio: displayWidth / displayHeight,
    }

    getUniquePairs(categoryNodes).forEach(([nodeA, nodeB]) => {
      const { data: fromData, x: fromX, y: fromY } = getNodeData(nodeA)
      const { data: toData } = getNodeData(nodeB)
      const alreadyConnected = relationships.value.some(
        (rel) => rel.ids.includes(fromData._id) && rel.ids.includes(toData._id),
      )
      if (alreadyConnected) return
      addRelationship(fromData, fromX, fromY, nodeB)
    })

    updateActiveRelationships()
  }, 1000)
}

function resetActiveSelections() {
  activeCategories.value = [...(data?.categories?.map((cat) => cat.slug) || [])]
  activeProjects.value = []
  activeWorks.value = []
  activeRelatedProjects.value = []
  // activeRelatedWorks.value = []
  // activeEvents.value = []
  // activeYears.value = []
  // activeWorkForms.value = []
  activeRelationships.value = []
}

function updateActiveRelationships() {
  const allCategorySlugs = data?.categories?.map((cat) => cat.slug) || []
  const showingAllCategoriesWithNoProjects =
    allCategorySlugs.length > 0 &&
    !activeProjects.value.length &&
    !activeWorks.value.length &&
    allCategorySlugs.every((slug) => activeCategories.value.includes(slug))

  if (showingAllCategoriesWithNoProjects) {
    // Show the category <-> category web instead of nothing
    activeRelationships.value = relationships.value.filter(
      (rel) => rel.from._type === 'category' && rel.to._type === 'category',
    )
    return
  }

  if (
    !activeCategories.value.length &&
    !activeProjects.value.length &&
    !activeWorks.value.length &&
    !activeRelatedProjects.value.length
    // !activeRelatedWorks.value.length &&
    // !activeEvents.value.length &&
    // !activeYears.value.length &&
    // !activeWorkForms.value.length
  ) {
    activeRelationships.value = relationships.value
    return
  }
  const newActiveRelationships: NodeRelationship[] = []
  activeCategories.value.forEach((slug) => {
    const newRelationships = relationships.value.filter(
      (rel) =>
        rel.from._type === 'category' &&
        rel.from.slug === slug &&
        rel.to._type === 'project' &&
        activeProjects.value.includes(rel.to.slug),
    )
    if (newRelationships.length) {
      newActiveRelationships.push(...newRelationships)
    }
  })
  activeProjects.value.forEach((slug) => {
    const newRelationships = relationships.value.filter((rel) => {
      // move down the tree
      const isFromProject =
        rel.from._type === 'project' && rel.from.slug === slug
      if (!isFromProject) return false
      const projectToWork =
        rel.to._type === 'work' && activeWorks.value.includes(rel.to.slug)
      const projectToRelatedProject =
        rel.to._type === 'impossibleProject' &&
        activeRelatedProjects.value.includes(rel.to.slug)
      // const projectToThirdPartyWork =
      //   rel.to._type === 'thirdPartyWork' &&
      //   activeRelatedWorks.value.includes(rel.to.slug)
      // const projectToEvent =
      //   rel.to._type === 'event' && activeEvents.value.includes(rel.to.slug)
      // const projectToWorkForm =
      //   rel.to._type === 'workForm' &&
      //   activeWorkForms.value.includes(rel.to.slug)
      // const projectToYear =
      //   rel.to._type === 'year' &&
      //   activeYears.value.includes(parseInt(rel.to.slug))
      return projectToWork || projectToRelatedProject
      //   projectToThirdPartyWork ||
      //   projectToEvent ||
      //   projectToWorkForm ||
      //   projectToYear
    })
    if (newRelationships?.length) {
      newActiveRelationships.push(...newRelationships)
    }
  })
  // activeWorks.value.forEach((slug) => {
  //   const activeRelationships = relationships.value.filter((rel) => {
  //     // move down the tree
  //     const isFromWork = rel.from._type === 'work' && rel.from.slug === slug
  //     if (!isFromWork) return false
  //     const workToThirdPartyWork =
  //       rel.to._type === 'thirdPartyWork' &&
  //       activeRelatedWorks.value.includes(rel.to.slug)
  //     const workToEvent =
  //       rel.to._type === 'event' && activeEvents.value.includes(rel.to.slug)
  //     const workToYear =
  //       rel.to._type === 'year' &&
  //       activeYears.value.includes(parseInt(rel.to.slug))
  //     const workToWorkForm =
  //       rel.to._type === 'workForm' &&
  //       activeWorkForms.value.includes(rel.to.slug)
  //     return workToThirdPartyWork || workToYear || workToWorkForm
  //   })
  //   if (activeRelationships.length) {
  //     newActiveRelationships.push(...activeRelationships)
  //   }
  // })
  // activeRelatedWorks.value.forEach((slug) => {
  //   const activeRelationships = relationships.value.filter((rel) => {
  //     const isFromThirdPartyWork =
  //       rel.from._type === 'thirdPartyWork' && rel.from.slug === slug
  //     if (!isFromThirdPartyWork) return false
  //     const thirdPartyWorkToYear =
  //       rel.to._type === 'year' &&
  //       activeYears.value.includes(parseInt(rel.to.slug))
  //     const thirdPartyWorkToWorkForm =
  //       rel.to._type === 'workForm' &&
  //       activeWorkForms.value.includes(rel.to.slug)
  //     return thirdPartyWorkToYear || thirdPartyWorkToWorkForm
  //   })
  //   if (activeRelationships.length) {
  //     newActiveRelationships.push(...activeRelationships)
  //   }
  // })
  // activeEvents.value.forEach((slug) => {
  //   const activeRelationships = relationships.value.filter((rel) => {
  //     const isFromEvent = rel.from._type === 'event' && rel.from.slug === slug
  //     if (!isFromEvent) return false
  //     const eventToYear =
  //       rel.to._type === 'year' &&
  //       activeYears.value.includes(parseInt(rel.to.slug))
  //     return eventToYear
  //   })
  //   if (activeRelationships.length) {
  //     newActiveRelationships.push(...activeRelationships)
  //   }
  // })
  // activeYears.value.forEach((year) => {
  //   const activeRelationships = relationships.value.filter((rel) => {
  //     const isToYear = rel.to._type === 'year' && rel.to.slug === `${year}`
  //     if (!isToYear) return false
  //     const yearFromWork =
  //       rel.from._type === 'work' && activeWorks.value.includes(rel.from.slug)
  //     const yearFromThirdPartyWork =
  //       rel.from._type === 'thirdPartyWork' &&
  //       activeRelatedWorks.value.includes(rel.from.slug)
  //     const yearFromEvent =
  //       rel.from._type === 'event' && activeEvents.value.includes(rel.from.slug)
  //     const yearFromProject =
  //       rel.from._type === 'project' &&
  //       activeProjects.value.includes(rel.from.slug)
  //     return (
  //       yearFromWork ||
  //       yearFromThirdPartyWork ||
  //       yearFromProject ||
  //       yearFromEvent
  //     )
  //   })
  //   if (activeRelationships.length) {
  //     newActiveRelationships.push(...activeRelationships)
  //   }
  // })
  // activeWorkForms.value.forEach((slug) => {
  //   const activeRelationships = relationships.value.filter((rel) => {
  //     const isFromWorkForm =
  //       rel.from._type === 'workForm' && rel.from.slug === slug
  //     if (!isFromWorkForm) return false
  //     const workFormFromWork =
  //       rel.to._type === 'work' && activeWorks.value.includes(rel.to.slug)
  //     const workFormFromThirdPartyWork =
  //       rel.to._type === 'thirdPartyWork' &&
  //       activeRelatedWorks.value.includes(rel.to.slug)
  //     const workFormFromEvent =
  //       rel.to._type === 'event' && activeEvents.value.includes(rel.to.slug)
  //     const workFormFromProject =
  //       rel.to._type === 'project' && activeProjects.value.includes(rel.to.slug)
  //     return (
  //       workFormFromWork ||
  //       workFormFromThirdPartyWork ||
  //       workFormFromProject ||
  //       workFormFromEvent
  //     )
  //   })
  //   if (activeRelationships.length) {
  //     newActiveRelationships.push(...activeRelationships)
  //   }
  // })
  activeRelationships.value = newActiveRelationships
}

function drawCanvas() {
  if (!CONTEXT) return
  const containerRect = canvas.value?.getBoundingClientRect() || {
    width: 0,
    height: 0,
  }

  CONTEXT.clearRect(0, 0, containerRect.width, containerRect.height)

  CONTEXT.lineWidth = 2
  CONTEXT.strokeStyle = '#aeaeff'

  activeRelationships.value.reverse().forEach((relationship) => {
    CONTEXT?.beginPath()
    CONTEXT?.moveTo(relationship.from.x, relationship.from.y)
    CONTEXT?.lineTo(relationship.to.x, relationship.to.y)
    // CONTEXT?.quadraticCurveTo(
    //   Math.min(
    //     Math.max(
    //       relationship.from.x > relationship.to.x
    //         ? relationship.from.y > relationship.to.y
    //           ? relationship.from.x -
    //             (relationship.from.x - relationship.to.x) / 2
    //           : relationship.from.x +
    //             (relationship.to.x - relationship.from.x) / 2
    //         : relationship.from.y > relationship.to.y
    //           ? relationship.from.x -
    //             (relationship.from.x - relationship.to.x) / 2
    //           : relationship.from.x +
    //             (relationship.to.x - relationship.from.x) / 2,
    //       0,
    //     ),
    //     containerRect.width,
    //   ),
    //   Math.max(
    //     Math.min(
    //       relationship.from.y > relationship.to.y
    //         ? relationship.from.x < relationship.to.x
    //           ? relationship.from.y +
    //             (relationship.from.y - relationship.to.y) / 2
    //           : relationship.from.y -
    //             (relationship.from.y - relationship.to.y) / 2
    //         : relationship.from.x < relationship.to.x
    //           ? relationship.from.y -
    //             (relationship.to.y - relationship.from.y) / 2
    //           : relationship.from.y +
    //             (relationship.to.y - relationship.from.y) / 2,
    //       containerRect.height,
    //     ),
    //     0,
    //   ),
    //   relationship.to.x,
    //   relationship.to.y,
    // )
    if (CONTEXT) {
      // if (relationship.to._type === 'thirdPartyWork') {
      //   CONTEXT.lineWidth = 2
      //   CONTEXT.setLineDash([8, 2])
      // } else if (
      //   relationship.to._type === 'workForm' ||
      //   relationship.to._type === 'year'
      // ) {
      //   CONTEXT.lineWidth = 2
      //   CONTEXT.setLineDash([2, 4])
      // } else {
      //   CONTEXT.lineWidth = 3
      //   CONTEXT.setLineDash([])
      // }
      if (relationship.to._type === 'category') {
        CONTEXT.strokeStyle = '#aeaeff'
        CONTEXT.setLineDash([8, 2])
      } else if (relationship.to._type === 'project') {
        CONTEXT.lineWidth = 2
        CONTEXT.strokeStyle = '#aeaeff'
        CONTEXT.setLineDash([])
      } else if (relationship.to._type === 'work') {
        CONTEXT.setLineDash([4, 2])
        CONTEXT.strokeStyle = '#aeaeff'
        CONTEXT.lineWidth = 1
      } else if (relationship.to._type === 'impossibleProject') {
        CONTEXT.setLineDash([])
        CONTEXT.strokeStyle = '#F9DFAD'
        CONTEXT.lineWidth = 2
      } else {
        CONTEXT.setLineDash([])
        CONTEXT.lineWidth = 2
        CONTEXT.strokeStyle = '#aeaeff'
      }
      CONTEXT.stroke()
      CONTEXT.closePath()
    }
  })
}
</script>

<template>
  <div class="projects-constellation" ref="projectsConstellation">
    <canvas class="projects-constellation__canvas" ref="canvas"></canvas>

    <nav
      v-if="
        data?.categories?.length ||
        data?.projects?.length ||
        data?.works?.length
      "
    >
      <div
        v-for="(category, index) in data.categories"
        :key="category.slug"
        class="projects-constellation__node-container"
        :class="{
          'node-active':
            activeCategories.includes(category.slug) ||
            $route.params.categorySlug === category.slug,
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(category)"
          aria-hidden="true"
        />
        <ProjectsConstellationNode :node="category" />
      </div>
      <div
        v-for="(project, index) in data.projects"
        :key="project._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeProjects.includes(project.slug),
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(project)"
          aria-hidden="true"
        />
        <ProjectsConstellationNode :node="project" />
      </div>
      <div
        v-for="(work, index) in data.works"
        :key="work._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeWorks.includes(work.slug),
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(work)"
          aria-hidden="true"
        />
        <ProjectsConstellationNode :node="work" />
      </div>
      <div
        v-for="(relatedProject, index) in relatedProjects"
        :key="relatedProject._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeRelatedProjects.includes(relatedProject.slug),
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(relatedProject)"
          aria-hidden="true"
        />
        <ProjectsConstellationNode :node="relatedProject" />
      </div>
    </nav>
    <!-- <nav v-if="relatedWorks?.length">
      <div
        v-for="(work, index) in relatedWorks.filter(
          (w) => w._type === 'thirdPartyWork',
        )"
        :key="work._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeRelatedWorks.includes(work.slug),
          'node-selected': $route.query.related === work.slug,
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(work)"
          aria-hidden="true"
        />
        <BaseNode
          :link="{ to: { query: { related: work.slug } } }"
          :node-type="work._type"
          >{{ work.title }}</BaseNode
        >
      </div>
      <div
        v-for="(work, index) in relatedWorks.filter((w) => w._type === 'event')"
        :key="work._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeEvents.includes(work.slug),
          'node-selected': $route.query.event === work.slug,
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(work)"
          aria-hidden="true"
        />
        <BaseNode
          :link="{ to: { query: { event: work.slug } } }"
          :node-type="work._type"
          >{{ work.title }}</BaseNode
        >
      </div>
    </nav> -->
    <!-- <nav v-if="years?.length">
      <div
        v-for="(year, index) in years"
        :key="year"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeYears.includes(year),
          'node-selected': $route.query.year === `${year}`,
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="
            JSON.stringify({
              _type: 'year',
              year: year,
            })
          "
          aria-hidden="true"
        />
        <BaseNode
          :link="{ to: { query: { year: year } } }"
          :node-type="'year'"
          >{{ year }}</BaseNode
        >
      </div>
    </nav> -->
    <!-- <nav v-if="workForms?.length">
      <div
        v-for="(form, index) in workForms"
        :key="form._id"
        class="projects-constellation__node-container"
        :class="{
          'node-active': activeWorkForms.includes(form.slug),
          'node-selected': $route.query.workForm === form.slug,
        }"
        :style="{
          transitionDelay: `${index * 0.01}s`,
        }"
      >
        <div
          class="projects-constellation__node-nucleus"
          :data-node="JSON.stringify(form)"
          aria-hidden="true"
        />
        <BaseNode
          :link="{ to: { query: { workForm: form.slug } } }"
          :node-type="form._type"
          >{{ form.name }}</BaseNode
        >
      </div>
    </nav> -->
  </div>
</template>

<style scoped>
.projects-constellation {
  display: flex;
  position: relative;
  width: 100%;
  margin: 0;
  height: 100%;
}

.projects-constellation__canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0.6;
}

.projects-constellation__node-container {
  position: absolute;
  /* long labels wrap instead of spanning the canvas, so they can be placed */
  max-width: 50%;
  top: 0;
  left: 0;
  /* transition:
    left 0.25s ease-in-out,
    top 0.25s ease-in-out; */

  .projects-constellation:has(.node-active) &:not(.node-active) {
    visibility: hidden;
  }
}

.projects-constellation__node-nucleus {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 0.6em;
  height: 0.6em;
  border-radius: 50%;
  z-index: -1;
  background-color: lime;
}
</style>
