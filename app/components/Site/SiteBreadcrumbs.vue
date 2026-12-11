<template>
  <div class="site-breadcrumbs">
    <nav class="site-breadcrumbs__nav">
      <ClientOnly>
        <template v-for="(breadcrumb, i) in breadcrumbs" :key="i">
          <NuxtLink
            :to="breadcrumb.link"
            class="site-breadcrumbs__breadcrumb t-breadcrumb"
            >{{ breadcrumb.label }}</NuxtLink
          >
          <span class="site-breadcrumbs__separator">•</span>
        </template>
      </ClientOnly>
      <NuxtLink
        :to="{ path: '/', query: { explore: 'true' } }"
        class="site-breadcrumbs__breadcrumb t-breadcrumb"
        >Explore</NuxtLink
      >
    </nav>
  </div>
</template>

<script lang="ts" setup>
const projectsNetwork = inject<ProjectsNetworkQueryResult | null>(
  'projectsNetwork',
)

const { breadcrumbs, addBreadcrumb } = useBreadcrumbs()

watch(
  () => useRoute().fullPath,
  () => {
    const newRouteObj = useRoute()
    if (!newRouteObj.name) return
    const { link, label } = getBreadcrumbLinkAndLabel(newRouteObj)

    // Avoid adding 'Explore' breadcrumb if it's already the first one.
    // Server and client duplicate this call so this would actually add it twice,
    // making 3 including the hardcoded instance.
    if (
      !label ||
      label === breadcrumbs.value?.[0]?.label ||
      (label?.toLowerCase() === 'explore' &&
        (breadcrumbs.value || []).length === 0)
    )
      return

    // Update breadcrumbs based on the new query
    addBreadcrumb({
      link,
      label,
    })
  },
  { immediate: true },
)

function getBreadcrumbLinkAndLabel(newRouteObj: ReturnType<typeof useRoute>) {
  let label = ''
  let link = {}
  const newName = newRouteObj.name
  const newQuery = newRouteObj.query
  if (newName === 'biography') {
    label = 'Biography'
    link = { path: '/biography' }
  } else if (newName === 'works') {
    label = 'Works'
    link = { path: '/works' }
  } else if (newName === 'events') {
    label = 'Current & Upcoming'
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
  } else if (
    ['works-categorySlug-projectSlug', 'works-all-projectSlug'].includes(
      String(newName),
    )
  ) {
    const projectTitle =
      projectsNetwork?.projects?.find(
        (project) => project.slug === newRouteObj.params.projectSlug,
      )?.title ?? ''
    label = 'Project: ' + projectTitle
    link = {
      path: `/works/${newRouteObj.params.categorySlug || 'all'}/${newRouteObj.params.projectSlug}`,
    }
  } else if (newName === 'works-categorySlug-projectSlug-workSlug') {
    const workTitle =
      projectsNetwork?.works?.find(
        (work) => work.slug === newRouteObj.params.workSlug,
      )?.title ?? ''
    label = 'Work: ' + workTitle
    link = {
      path: `/works/${newRouteObj.params.categorySlug || 'all'}/${newRouteObj.params.projectSlug}/${newRouteObj.params.workSlug}`,
    }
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
  return { label, link }
}
</script>

<style scoped>
.site-breadcrumbs {
  display: flex;
  position: relative;
  background-color: var(--background-color-muted);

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
      var(--background-color-muted)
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
  color: var(--color-text-muted);
  &:first-child {
    color: var(--color-text);
  }
  &:hover {
    color: var(--color-link);
  }
}

.site-breadcrumbs__separator {
  color: var(--color-text-muted);
}
</style>
