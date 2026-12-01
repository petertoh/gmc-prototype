<template>
  <div class="site-breadcrumbs">
    <nav class="site-breadcrumbs__nav">
      <template v-for="(breadcrumb, i) in breadcrumbs" :key="i">
        <NuxtLink :to="breadcrumb.link" class="site-breadcrumbs__breadcrumb">{{
          breadcrumb.label
        }}</NuxtLink>
        <span class="site-breadcrumbs__separator">•</span>
      </template>
      <NuxtLink
        :to="{ path: '/', query: { explore: 'true' } }"
        class="site-breadcrumbs__toggle"
        >Explore</NuxtLink
      >
    </nav>
  </div>
</template>

<script lang="ts" setup>
interface Breadcrumb {
  link: Record<string, any>
  label: string
}

const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)
const breadcrumbs = useState<Breadcrumb[]>('breadcrumbs', () => [])
watch(
  () => useRoute().fullPath,
  () => {
    let label = ''
    let link = {}
    const newRouteObj = useRoute()
    const newName = newRouteObj.name
    const newQuery = newRouteObj.query
    if (!newName) return
    if (newName === 'biography') {
      label = 'Biography'
      link = { path: '/biography' }
    } else if (newName === 'works') {
      label = 'Works'
      link = { path: '/works' }
    } else if (newName === 'events') {
      label = 'Current & Upcoming Events'
      link = { path: '/events' }
    } else if (newName === 'about') {
      label = 'About the Estate'
      link = { path: '/about' }
    } else if (newName === 'index') {
      if (newQuery?.explore === 'true') {
        label = 'Explore'
        link = { path: '/', query: { explore: 'true' } }
      } else {
        label = 'Home'
        link = { path: '/' }
      }
    } else if (newName === 'works-categorySlug') {
      const categoryTitle =
        projectsNetwork?.categories?.find(
          (category) => category.slug === newRouteObj.params.categorySlug,
        )?.name ?? ''
      label = 'Category: ' + categoryTitle
      link = { path: `/works/${newRouteObj.params.categorySlug}` }
    }
    //  else if (queryType === 'work') {
    //   const workTitle =
    //     projectsNetwork?.projects
    //       ?.flatMap((project) => project.works ?? [])
    //       .find((work) => work.slug === newQuery.work)?.title ?? ''
    //   label = 'Work: ' + workTitle
    // } else if (queryType === 'related') {
    //   const relatedTitle =
    //     projectsNetwork?.projects
    //       ?.flatMap((project) => [project, ...(project.works ?? [])])
    //       .find((work) => work.slug === newQuery.related)?.title ?? ''
    //   label = 'Related: ' + relatedTitle
    // } else if (queryType === 'workForm') {
    //   const workFormTitle =
    //     projectsNetwork?.projects
    //       ?.flatMap((project) => [project, ...(project.works ?? [])])
    //       .find((work) =>
    //         work.workForm?.some((form) => form.slug === newQuery.workForm),
    //       )
    //       ?.workForm?.find((form) => form.slug === newQuery.workForm)?.name ??
    //     ''
    //   label = 'Form: ' + workFormTitle
    // } else if (queryType === 'year') {
    //   label = 'Year: ' + label
    // } else if (queryType === 'years') {
    //   label = 'Years: ' + label
    // }
    // Update breadcrumbs based on the new query
    breadcrumbs.value = [
      {
        link,
        label,
      },
      ...breadcrumbs.value,
    ]
  },
)
</script>

<style scoped>
.site-breadcrumbs {
  display: flex;
  position: relative;
  background-color: var(--color-background-muted);

  &:after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 10em;
    background: linear-gradient(
      to right,
      transparent,
      var(--color-background-muted)
    );
    pointer-events: none;
    z-index: 1;
  }
}

.site-breadcrumbs__nav {
  display: flex;
  align-items: center;
  gap: 0.5em;
  overflow-x: auto;
  flex: 1;
  padding: 1rem 10em 1rem var(--width-gutter);

  /* hide scrollbar */
  scrollbar-width: none; /* For Firefox */
  &::-webkit-scrollbar {
    display: none; /* For Chrome, Safari, and Opera */
  }
}

.site-breadcrumbs__breadcrumb {
  white-space: nowrap;
  /* &:hover {
    color: blue;
  } */
  /* &:not(:last-child) {
    opacity: 0.4;
    &:hover {
      opacity: 1;
    }
  } */
}

/* .site-breadcrumbs__separator {
  opacity: 0.4;
} */
</style>
