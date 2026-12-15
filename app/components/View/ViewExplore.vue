<template>
  <div class="explore-view">
    <ClientOnly>
      <div
        v-for="(slide, index) in slides"
        :key="slide._id"
        class="explore-view__slide"
        v-show="currentSlide === slides.indexOf(slide)"
      >
        <div class="explore-view__slide-content">
          <div v-if="slide._type === 'explorePath'">
            <BaseBlocks :blocks="slide.text" />
          </div>
          <div v-else-if="slide._type === 'work'">
            Media from {{ slide.title }} ({{ slide.slug }})
          </div>
        </div>
        <NuxtLink
          :to="index < slides.length - 1 ? slides[index + 1]?.slideLink : '/'"
          class="explore-view__slide-button"
        >
          <span class="visually-hidden">Next</span>
        </NuxtLink>
      </div>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  data: ExploreData
}>()

const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)

// create a simple array of sequential slides to click through in the explore view
const slidesData = computed(() => {
  const slides = []
  for (const path of props.data?.paths || []) {
    // start each section with a text slide
    const textSlide = {
      _id: path._id,
      _type: path._type,
      slug: path.slug,
      slideLink: path.slideLink,
      text: path.text,
    }
    slides.push(textSlide)
    slides.push(
      ...(path.works || []).map((work) => ({
        _id: work._id,
        _type: work._type,
        slug: work.slug,
        slideLink: work.slideLink,
        title: work.title,
        media: work.media,
        dates: work.dates,
        category: work.category,
      })),
    )
  }
  return slides
})

const slides = ref(slidesData.value)
const currentSlide = ref(0)

watch(
  () => useRoute().query,
  async (newQuery) => {
    const { explorePath, type, slug } = newQuery
    if (!explorePath) {
      await navigateTo('/')
    }
    if (explorePath === '0') {
      currentSlide.value = 0
    } else if (explorePath && slug) {
      currentSlide.value = slides.value.findIndex(
        (slide) => slide._type === type && slide.slug === slug,
      )

      /**
       * todo: If a visitor is using a saved breadcrumb,
       * and the CMS has updated the explore paths,
       * we may need to fetch data directly to create the appropriate slide.
       * Each explore path has its own _id, so we may need to fetch it separately if it's not found in the current slides.
       * For now, just navigate to the homepage.
       */
      if (currentSlide.value === -1) {
        await navigateTo('/')
        // if (type === 'work') {
        //   // fetch work and create a slide for it
        // } else if (type === 'explorePath') {
        //   // fetch explorePath and create slides for it
        // }
      }
    }
  },
  { immediate: true },
)

// when a slide changes, update the global breadcrumbs
const { addBreadcrumb } = useBreadcrumbs()
watchEffect(() => {
  const slide = slides.value[currentSlide.value]
  if (slide?._type !== 'work') return

  const projectSlug = projectsNetwork?.projects.find((project) =>
    project.works?.some((work) => work._ref === slide._id),
  )?.slug

  const years = formatYears(slide.dates)

  addBreadcrumb({
    link: {
      path: `/works/${slide.category?.slug || 'all'}/${projectSlug}/${slide.slug}`,
    },
    label: `Work: ${slide.title}${years ? ` (${years})` : ''}`,
  })
})
</script>

<style scoped>
.explore-view {
  height: 100lvh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.explore-view__slide {
  position: relative;
  width: 400px;
  height: 400px;
  border: 1px solid #ccc;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.explore-view__slide[v-show='true'] {
  display: block;
}
.explore-view__slide-content {
  text-align: center;
  max-width: 10em;
}
.explore-view__slide-button {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background: transparent;
  border: none;
  cursor: pointer;
}
</style>
