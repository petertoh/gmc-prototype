<template>
  <div class="explore-view">
    <ClientOnly>
      <div
        v-for="slide in slides"
        :key="slide._key || slide._id"
        class="explore-view__slide"
        v-show="currentSlide === slides.indexOf(slide)"
      >
        <div class="explore-view__slide-content">
          <div v-if="slide._type === 'text'">
            <BaseBlocks :blocks="slide.text" />
          </div>
          <div v-else>Media from {{ slide.title }} ({{ slide.slug }})</div>
        </div>
        <button
          type="button"
          @click="changeSlides"
          class="explore-view__slide-button"
        >
          <span class="visually-hidden">Next</span>
        </button>
      </div>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
import { defineQuery } from 'groq'
import {
  workCardFields,
  workCategoryFields,
  workCardFieldsWithCategory,
} from '~/assets/groq/works'

const props = defineProps<{
  data: ExploreQueryResult
}>()

// construct a query for explore works based on the paths and their classifications
const worksFields = props.data?.paths
  ?.map((path) => {
    const key = path._id
    let queryPart = ''
    switch (path.classification?._type) {
      case 'project':
        queryPart = `*[_type == "project" && _id == "${path.classification._id}"]{
            works[]->{
              ${workCardFields},
              "category": ^.category[0]->{
                ${workCategoryFields}
              }
            }
          }.works`
        break
      case 'category':
        queryPart = `*[_type == "project" && references("${path.classification._id}")]{
            works[]->{
              ${workCardFields},
              "category": ^.category[0]->{
                ${workCategoryFields}
              }
            }
          }.works`
        break
      case 'workForm':
        queryPart = `*[_type == "work" && "${path.classification._id}" in workForm[]._ref]{
            ${workCardFieldsWithCategory}
          }`
        break
      default:
        queryPart = `[]`
        break
    }
    return `"${key}": ${queryPart}`
  })
  .join(',')
const worksQuery = defineQuery(`{${worksFields}}`)

// store explore works data once it's available
const exploreWorks = ref<Record<string, any>>({})

// lazily query explore works data based on the constructed query
const { data: worksData, status: worksDataStatus } =
  useLazySanityQuery<Record<string, any[]>>(worksQuery)

// update explore works data when the lazy query returns results
// this flattens arrays and removes duplicate works based on their IDs
// paths are iterated in their defined order because the query result's key order is not guaranteed
watchEffect(() => {
  if (worksDataStatus.value === 'success' && worksData.value) {
    const works: Record<string, any[]> = {}
    const seenWorkIds = new Set<string>()
    for (const path of props.data?.paths || []) {
      const key = path._id
      works[key] = (worksData.value[key] || []).flat().filter((w) => {
        if (seenWorkIds.has(w._id)) return false
        seenWorkIds.add(w._id)
        return true
      })
    }
    exploreWorks.value = works
  }
})
// create a simple array of sequential slides to click through in the explore view
const slides = computed(() => {
  const slides = []
  for (const key in exploreWorks.value) {
    // start each section with a text slide
    const textSlide = reactive({
      _type: 'text',
      _key: key,
      text: props.data?.paths?.find((p) => p._id === key)?.text || '',
    })
    slides.push(textSlide)
    const works = exploreWorks.value[key]
    slides.push(...works)
  }
  return slides
})

// carousel functionality for navigating through slides
const currentSlide = ref(0)
function changeSlides() {
  if (currentSlide.value < slides.value.length - 1) {
    currentSlide.value++
  } else {
    currentSlide.value = 0
  }
}

// when a slide changes, update the global breadcrumbs
const { addBreadcrumb } = useBreadcrumbs()
watchEffect(() => {
  const slide = slides.value[currentSlide.value]
  if (slide?._type !== 'work') return

  const years = formatYears(slide.dates)

  addBreadcrumb({
    link: {
      path: `/works/${slide.category?.slug || 'all'}/${slide.slug}`,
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
