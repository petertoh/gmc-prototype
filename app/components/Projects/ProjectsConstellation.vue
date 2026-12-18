<script setup lang="ts">
import type { ProjectsNetworkQueryResult } from '#build/types/sanity-typegen'

type NetworkNode =
  | NonNullable<ProjectsNetworkQueryResult['categories']>[number]
  | NonNullable<ProjectsNetworkQueryResult['projects']>[number]
  | NonNullable<ProjectsNetworkQueryResult['works']>[number]
  | NonNullable<ProjectsNetworkQueryResult['impossibleProjects']>[number]

type NodeKind = 'category' | 'project' | 'work' | 'impossibleProject'

type ConstellationNode = {
  id: string
  type: NodeKind
  slug: string
  data: NetworkNode
}

type ConstellationEdge = {
  id: string
  from: string
  to: string
  kind:
    | 'category-category'
    | 'category-project'
    | 'project-work'
    | 'project-impossibleProject'
}

const data = inject<ProjectsNetworkQueryResult | null>('projectsNetwork')

// expandable: this instance can show every node at full width (see the
// toggle in the default layout)
const props = defineProps<{ expandable?: boolean }>()

const route = useRoute()
const categoryWeb = useCategoryWeb()
const overviewGraph = useOverviewGraph()
const expandedState = useConstellationExpanded()
const expanded = computed(() => !!props.expandable && expandedState.value)

// The layout mode follows `expanded`, but only once the layout for it has
// been worked out (the column is still resizing right after the toggle).
type Mode = 'compact' | 'expanded'
const mode = ref<Mode>('compact')

const projectsConstellation = ref<HTMLDivElement | null>(null)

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

// Every node and line is derived from the network data once; which of them
// are shown is decided by the active* slugs above.
const allNodes = computed<ConstellationNode[]>(() => {
  const nodes: ConstellationNode[] = []
  const add = (type: NodeKind, list: NetworkNode[] | null | undefined) =>
    list?.forEach((item) =>
      nodes.push({ id: item._id, type, slug: String(item.slug), data: item }),
    )
  add('category', data?.categories)
  add('project', data?.projects)
  add('work', data?.works)
  add('impossibleProject', data?.impossibleProjects)
  return nodes
})
const nodeById = computed(
  () => new Map(allNodes.value.map((node) => [node.id, node])),
)

// parent id -> child ids: category > project > work / impossible project
const childrenOf = computed(() => {
  const map = new Map<string, string[]>()
  const link = (parent: string, child: string) => {
    if (!nodeById.value.has(parent) || !nodeById.value.has(child)) return
    const children = map.get(parent) ?? []
    if (!children.includes(child)) children.push(child)
    map.set(parent, children)
  }
  data?.projects?.forEach((project) => {
    project.category?.forEach((category) => link(category._ref, project._id))
    project.works?.forEach((work) => link(project._id, work._ref))
  })
  data?.impossibleProjects?.forEach((impossible) =>
    impossible.relatedProjects?.forEach((project) =>
      link(project._ref, impossible._id),
    ),
  )
  return map
})
const parentsOf = computed(() => {
  const map = new Map<string, string[]>()
  childrenOf.value.forEach((children, parent) =>
    children.forEach((child) =>
      map.set(child, [...(map.get(child) ?? []), parent]),
    ),
  )
  return map
})

const allEdges = computed<ConstellationEdge[]>(() => {
  const edges: ConstellationEdge[] = []
  childrenOf.value.forEach((children, parent) =>
    children.forEach((child) => {
      const from = nodeById.value.get(parent)?.type
      const to = nodeById.value.get(child)?.type
      edges.push({
        id: `${parent}:${child}`,
        from: parent,
        to: child,
        kind: `${from}-${to}` as ConstellationEdge['kind'],
      })
    }),
  )
  // every category connects to every other category exactly once
  getUniquePairs(
    allNodes.value.filter((node) => node.type === 'category'),
  ).forEach(([a, b]) =>
    edges.push({
      id: `${a.id}:${b.id}`,
      from: a.id,
      to: b.id,
      kind: 'category-category',
    }),
  )
  return edges
})

const activeSlugs = computed<Record<NodeKind, string[]>>(() => ({
  category: activeCategories.value,
  project: activeProjects.value,
  work: activeWorks.value,
  impossibleProject: activeRelatedProjects.value,
}))
const visibleIds = computed(
  () =>
    new Set(
      allNodes.value
        .filter(
          (node) =>
            mode.value === 'expanded' ||
            activeSlugs.value[node.type].includes(node.slug),
        )
        .map((node) => node.id),
    ),
)
// all categories and nothing deeper: the reset state, drawn as a web
const showingCategoryWeb = computed(
  () =>
    mode.value === 'compact' &&
    !!data?.categories?.length &&
    !activeProjects.value.length &&
    !activeWorks.value.length &&
    data.categories.every((category) =>
      activeCategories.value.includes(category.slug),
    ),
)
const visibleEdgeIds = computed(
  () =>
    new Set(
      allEdges.value
        .filter((edge) =>
          edge.kind === 'category-category'
            ? showingCategoryWeb.value
            : visibleIds.value.has(edge.from) && visibleIds.value.has(edge.to),
        )
        .map((edge) => edge.id),
    ),
)

// Layout. Positions live in a persistent "world" (node centers, in px), so a
// node keeps its place as you move up and down the tree. Each level is laid
// out once, the first time it is needed (see constellationLayout.ts). The
// camera then pans/shrinks the world so everything visible stays in view,
// and what's drawn is tweened between camera positions.
// Each mode keeps its own positions and node sizes (both depend on the
// canvas size), so collapsing brings back the layout you left.
const worlds: Record<Mode, Map<string, Point>> = {
  compact: new Map(),
  expanded: new Map(),
}
const sizeMaps: Record<Mode, Map<string, Size>> = {
  compact: new Map(),
  expanded: new Map(),
}
const worldBounds: Record<Mode, Size | null> = { compact: null, expanded: null }
let world = worlds.compact
let sizes = sizeMaps.compact
const levelOne = new Map<string, Point>() // category positions as 0-1 fractions
const layoutSeed = Math.floor(Math.random() * 2 ** 32)
const TWEEN_MS = 650
// matches the column's expand/collapse transition in the default layout
const MODE_TWEEN_MS = 500
// children sit closer to their parent when the whole graph is on screen
const EXPANDED_REACH = 0.14

let bounds: Size = { width: 0, height: 0 }
let initialized = false
let tweenFrame = 0
let resizeTimer: ReturnType<typeof setTimeout> | undefined
let resizeObserver: ResizeObserver | null = null

const ready = ref(false)
// nodes the current layout shows
const shownIds = shallowRef(new Set<string>())
// where every node is currently drawn, and the camera's current scale
const displayed = shallowRef<Record<string, Point>>({})
const displayedScale = ref(1)
// how far each line is drawn from its parent toward its child (0-1)
const edgeProgress = shallowRef<Record<string, number>>({})
// lines grow out of their parent and retract back into it
const drawnLines = computed(() =>
  ready.value
    ? allEdges.value.flatMap((edge) => {
        const from = displayed.value[edge.from]
        const to = displayed.value[edge.to]
        const progress = edgeProgress.value[edge.id] ?? 0
        if (!from || !to || progress <= 0) return []
        return {
          edge,
          x1: from.x,
          y1: from.y,
          x2: from.x + (to.x - from.x) * progress,
          y2: from.y + (to.y - from.y) * progress,
        }
      })
    : [],
)

const box = (id: string): LayoutBox => ({
  id,
  width: sizes.get(id)?.width ?? 0,
  height: sizes.get(id)?.height ?? 0,
})
const placed = (id: string): PlacedBox => ({
  ...box(id),
  ...(world.get(id) as Point),
})

function measureNodes() {
  sizes.clear()
  projectsConstellation.value
    ?.querySelectorAll<HTMLElement>('[data-node-id]')
    .forEach((el) =>
      sizes.set(String(el.dataset.nodeId), {
        width: el.offsetWidth,
        height: el.offsetHeight,
      }),
    )
}

// level 1: the categories, spread across the canvas
function placeLevelOne() {
  const categories = allNodes.value.filter((node) => node.type === 'category')
  if (levelOne.size !== categories.length) {
    levelOne.clear()
    const positions = spreadLayout(
      categories.map((node) => box(node.id)),
      bounds,
      createRng(layoutSeed),
    )
    Object.entries(positions).forEach(([id, point]) =>
      levelOne.set(id, {
        x: point.x / bounds.width,
        y: point.y / bounds.height,
      }),
    )
  }
  categories.forEach(({ id }) => {
    const point = levelOne.get(id)
    if (point) {
      world.set(id, { x: point.x * bounds.width, y: point.y * bounds.height })
    }
  })
  // the mini copy in ViewMap draws the same shape
  if (mode.value === 'compact') {
    categoryWeb.value = {
      points: [...levelOne.values()],
      aspectRatio: bounds.width / bounds.height,
    }
  }
}

// the visible parent a node hangs from, preferring the one in the URL
function preferredParent(id: string) {
  const parents = (parentsOf.value.get(id) ?? []).filter((parent) =>
    world.has(parent),
  )
  const visibleParents = parents.filter((parent) =>
    visibleIds.value.has(parent),
  )
  const candidates = visibleParents.length ? visibleParents : parents
  const routeSlugs = [route.params.categorySlug, route.params.projectSlug]
  return (
    candidates.find((parent) =>
      routeSlugs.includes(nodeById.value.get(parent)?.slug),
    ) ?? candidates[0]
  )
}

// level 2+: fan a node's children out away from it, around whatever else is
// visible with it
function placeChildren(parentId: string) {
  if (!world.has(parentId)) return
  const childIds = (childrenOf.value.get(parentId) ?? []).filter(
    (id) => !world.has(id),
  )
  if (!childIds.length) return

  const grandparent = preferredParent(parentId)
  const obstacles = [...visibleIds.value]
    .filter((id) => id !== parentId && !childIds.includes(id) && world.has(id))
    .map(placed)
  const fixedIds = new Set([parentId, ...obstacles.map((box) => box.id)])
  const fixedSegments = allEdges.value
    .filter(
      (edge) =>
        edge.kind !== 'category-category' &&
        fixedIds.has(edge.from) &&
        fixedIds.has(edge.to),
    )
    .map((edge): [Point, Point] => [
      world.get(edge.from) as Point,
      world.get(edge.to) as Point,
    ])

  const positions = fanLayout({
    parent: placed(parentId),
    anchor: grandparent ? (world.get(grandparent) ?? null) : null,
    children: childIds.map(box),
    obstacles,
    fixedSegments,
    bounds,
    rng: createRng(layoutSeed ^ hashString(parentId)),
    reach: mode.value === 'expanded' ? EXPANDED_REACH : undefined,
  })
  Object.entries(positions).forEach(([id, point]) => world.set(id, point))
}

// make sure every visible node has a world position
// nodes with no placed parent (e.g. a project in a category that isn't on the
// works page) are scattered into whatever space is left
function placeUnparented(ids: string[]) {
  const unplaced = ids.filter((id) => !world.has(id))
  if (!unplaced.length) return
  const positions = spreadLayout(
    unplaced.map(box),
    bounds,
    createRng(layoutSeed),
    {
      obstacles: [...world.keys()].map(placed),
    },
  )
  Object.entries(positions).forEach(([id, point]) => world.set(id, point))
}

// expanded: every node, level by level, each level fanning around the last
function placeEverything() {
  const idsOf = (type: NodeKind) =>
    allNodes.value.filter((node) => node.type === type).map((node) => node.id)
  idsOf('category').forEach(placeChildren)
  placeUnparented(idsOf('project'))
  idsOf('project').forEach(placeChildren)
  placeUnparented(allNodes.value.map((node) => node.id))
}

function ensurePlaced() {
  if (mode.value === 'expanded') {
    placeEverything()
    return
  }
  const order: NodeKind[] = ['project', 'work', 'impossibleProject']
  order.forEach((type) =>
    visibleIds.value.forEach((id) => {
      if (nodeById.value.get(id)?.type !== type || world.has(id)) return
      const parent = preferredParent(id)
      if (parent) placeChildren(parent)
      if (!world.has(id)) {
        world.set(id, { x: bounds.width / 2, y: bounds.height / 2 })
      }
    }),
  )
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

function moveTo(
  targets: Record<string, Point>,
  targetScale: number,
  animate: boolean,
  duration = TWEEN_MS,
) {
  cancelAnimationFrame(tweenFrame)
  // nodes appearing for the first time are already at their final spot, so
  // they fade in rather than travel; only the lines move toward them
  const from: Record<string, Point> = { ...targets, ...displayed.value }
  Object.keys(targets).forEach((id) => {
    if (!shownIds.value.has(id)) from[id] = targets[id] as Point
  })
  const edgeTargets: Record<string, number> = {}
  allEdges.value.forEach((edge) => {
    edgeTargets[edge.id] = visibleEdgeIds.value.has(edge.id) ? 1 : 0
  })

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  if (!animate || reduceMotion) {
    displayed.value = { ...from, ...targets }
    displayedScale.value = targetScale
    edgeProgress.value = edgeTargets
    return
  }

  const fromScale = displayedScale.value
  const fromProgress = { ...edgeProgress.value }
  const start = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / duration)
    const eased = easeInOut(progress)
    const next = { ...displayed.value }
    Object.entries(targets).forEach(([id, to]) => {
      const origin = from[id] as Point
      next[id] = {
        x: origin.x + (to.x - origin.x) * eased,
        y: origin.y + (to.y - origin.y) * eased,
      }
    })
    const nextProgress: Record<string, number> = {}
    Object.entries(edgeTargets).forEach(([id, to]) => {
      const origin = fromProgress[id] ?? 0
      nextProgress[id] = origin + (to - origin) * eased
    })
    displayed.value = next
    displayedScale.value = fromScale + (targetScale - fromScale) * eased
    edgeProgress.value = nextProgress
    if (progress < 1) tweenFrame = requestAnimationFrame(step)
  }
  tweenFrame = requestAnimationFrame(step)
}

function applyLayout(animate: boolean, duration = TWEEN_MS) {
  if (!bounds.width || !bounds.height) return
  ensurePlaced()
  const visible = [...visibleIds.value]
    .filter((id) => world.has(id))
    .map(placed)
  const camera = fitCamera(visible, bounds)
  const targets: Record<string, Point> = {}
  visible.forEach((node) => {
    targets[node.id] = {
      x: node.x * camera.scale + camera.x,
      y: node.y * camera.scale + camera.y,
    }
  })
  moveTo(targets, camera.scale, animate, duration)
  shownIds.value = new Set(visible.map((node) => node.id))
}

async function init() {
  const container = projectsConstellation.value
  if (initialized || !container?.clientWidth || !container.clientHeight) return
  initialized = true
  // text wraps differently once fonts load, so measure after
  await document.fonts?.ready
  await nextTick()
  bounds = { width: container.clientWidth, height: container.clientHeight }
  worldBounds.compact = bounds
  measureNodes()
  placeLevelOne()
  applyLayout(false)
  ready.value = true
  if (props.expandable) setTimeout(buildOverview)
}

// The expand button shows the whole graph in a square. It's laid out like the
// expanded view, off to the side, without touching what's on screen.
const OVERVIEW_SIZE = 900
function buildOverview() {
  const previous = { world, sizes, bounds, mode: mode.value }
  world = new Map()
  sizes = sizeMaps.compact
  bounds = { width: OVERVIEW_SIZE, height: OVERVIEW_SIZE }
  mode.value = 'expanded'
  try {
    placeLevelOne()
    placeEverything()
    const boxes = allNodes.value
      .filter((n) => world.has(n.id))
      .map((n) => placed(n.id))
    const camera = fitCamera(boxes, bounds)
    const index = new Map(boxes.map((b, i) => [b.id, i]))
    overviewGraph.value = {
      points: boxes.map((b) => ({
        x: (b.x * camera.scale + camera.x) / OVERVIEW_SIZE,
        y: (b.y * camera.scale + camera.y) / OVERVIEW_SIZE,
      })),
      edges: allEdges.value.flatMap((edge) => {
        const from = index.get(edge.from)
        const to = index.get(edge.to)
        return edge.kind === 'category-category' ||
          from === undefined ||
          to === undefined
          ? []
          : [[from, to] as [number, number]]
      }),
    }
  } finally {
    world = previous.world
    sizes = previous.sizes
    bounds = previous.bounds
    mode.value = previous.mode
  }
}

const isSameSize = (a: Size, b: Size) =>
  Math.abs(a.width - b.width) < 2 && Math.abs(a.height - b.height) < 2

// Lays everything out again for the current mode and canvas size. Pass `size`
// to lay out for a size the canvas is about to have, using the node sizes
// already measured for the mode (collapsing, where the old size is known).
function relayout(size?: Size) {
  const container = projectsConstellation.value
  if (!ready.value || !container) return
  const next = size ?? {
    width: container.clientWidth,
    height: container.clientHeight,
  }
  if (!next.width || !next.height) return

  const nextMode: Mode = expanded.value ? 'expanded' : 'compact'
  const modeChanged = nextMode !== mode.value
  if (!modeChanged && isSameSize(next, bounds)) return

  mode.value = nextMode
  world = worlds[nextMode]
  sizes = sizeMaps[nextMode]
  bounds = next
  if (!size || !sizes.size) measureNodes()
  // positions are in px, so they only carry over at the same size
  const known = worldBounds[nextMode]
  if (!known || !isSameSize(known, next)) {
    world.clear()
    worldBounds[nextMode] = next
  }
  placeLevelOne()
  // a mode change glides; a plain resize just snaps to the new size
  applyLayout(modeChanged, MODE_TWEEN_MS)
}

function scheduleRelayout() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => relayout(), 150)
}

function handleResize() {
  if (!initialized) {
    init()
    return
  }
  scheduleRelayout()
}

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
  const container = projectsConstellation.value
  if (!container) return
  container.addEventListener('click', handleClickOnContainer)
  resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(container)
  init()
})
onBeforeUnmount(() => {
  projectsConstellation.value?.removeEventListener(
    'click',
    handleClickOnContainer,
  )
  resizeObserver?.disconnect()
  cancelAnimationFrame(tweenFrame)
  clearTimeout(resizeTimer)
})

watch(
  () => route.path,
  () => {
    filterActiveItems(route.name)
    if (ready.value) applyLayout(true)
  },
  { immediate: true },
)

watch(expanded, (isExpanded) => {
  filterActiveItems(route.name)
  const compactSize = worldBounds.compact
  if (!isExpanded && compactSize && sizeMaps.compact.size) {
    // the compact size is known, so glide there while the column shrinks
    relayout(compactSize)
  } else {
    // the expanded size isn't known until the column has finished growing
    scheduleRelayout()
  }
})

const nodeStyle = (id: string) => {
  const point = displayed.value[id]
  const size = sizes.get(id)
  if (!point || !size) return undefined
  return {
    transform: `translate(${Math.round(point.x - size.width / 2)}px, ${Math.round(point.y - size.height / 2)}px) scale(${displayedScale.value})`,
  }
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

function resetActiveSelections() {
  activeCategories.value = [...(data?.categories?.map((cat) => cat.slug) || [])]
  activeProjects.value = []
  activeWorks.value = []
  activeRelatedProjects.value = []
  // activeRelatedWorks.value = []
  // activeEvents.value = []
  // activeYears.value = []
  // activeWorkForms.value = []
}
</script>

<template>
  <div class="projects-constellation" ref="projectsConstellation">
    <svg class="projects-constellation__lines" aria-hidden="true">
      <line
        v-for="line in drawnLines"
        :key="line.edge.id"
        class="projects-constellation__line"
        :class="`projects-constellation__line--${line.edge.kind}`"
        :x1="line.x1"
        :y1="line.y1"
        :x2="line.x2"
        :y2="line.y2"
      />
    </svg>

    <nav v-if="allNodes.length">
      <div
        v-for="node in allNodes"
        :key="node.id"
        class="projects-constellation__node-container"
        :class="{ 'is-visible': ready && shownIds.has(node.id) }"
        :style="nodeStyle(node.id)"
        :data-node-id="node.id"
      >
        <div class="projects-constellation__node-nucleus" aria-hidden="true" />
        <ProjectsConstellationNode :node="node.data" />
      </div>
    </nav>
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

.projects-constellation__lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  opacity: 0.6;
}

.projects-constellation__line {
  stroke: #aeaeff;
  stroke-width: 2;
}

.projects-constellation__line--category-category {
  stroke-dasharray: 8 2;
}

.projects-constellation__line--project-work {
  stroke-dasharray: 4 2;
  stroke-width: 1;
}

.projects-constellation__line--project-impossibleProject {
  stroke: var(--background-color-node-impossible);
}

.projects-constellation__node-container {
  position: absolute;
  /* long labels wrap instead of spanning the canvas, so they can be placed */
  max-width: 50%;
  top: 0;
  left: 0;
  /* hidden nodes stay in the DOM so they can be measured */
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  /* leaving: fade out at once while the line retracts */
  transition:
    opacity 0.2s ease-in-out,
    visibility 0s linear 0.2s;

  /* arriving: appear in place once the line has mostly reached it */
  &.is-visible {
    visibility: visible;
    opacity: 1;
    pointer-events: auto;
    transition: opacity 0.3s ease-in-out 0.35s;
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
