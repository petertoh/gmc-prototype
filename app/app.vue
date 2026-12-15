<script setup lang="ts">
import { projectsNetworkQuery } from '~/assets/groq/projectsNetworkQuery'
import { worksOverviewQuery } from '~/assets/groq/works'
import { siteSettingsQuery } from '~/assets/groq/siteSettings'

const { data, error } = await useSanityQuery<{
  siteSettings: SiteSettingsQueryResult
  projectsNetwork: ProjectsNetworkQueryResult
  categoriesOverview: WorksOverviewQueryResult
}>(`{
  "siteSettings": ${siteSettingsQuery},
  "projectsNetwork": ${projectsNetworkQuery},
  "categoriesOverview": ${worksOverviewQuery}
}`)

if (error.value) {
  console.error(error.value)
}

// // Redirect to explore page if not already explored and on the index route
// const hasExplored = useState('hasExplored', () => false)
// const route = useRoute()
// if (route.name === 'index' && !route.query?.explorePath && !hasExplored.value) {
//   navigateTo({ path: '/', query: { explorePath: '0' } })
//   hasExplored.value = true
// }

// Make the projects network data available to all child components
provide('siteSettings', data.value?.siteSettings)
provide('projectsNetwork', data.value?.projectsNetwork)
</script>

<template>
  <NuxtLayout>
    <template
      v-if="['biography', 'events', 'about'].includes(String($route.name))"
      #column-left
    >
      <div id="layout-left" />
    </template>
    <template
      v-else-if="
        !['index'].includes(String($route.name)) && data?.categoriesOverview
      "
      #column-left
    >
      <ViewMap :page="data.categoriesOverview" />
    </template>

    <NuxtPage />
  </NuxtLayout>
</template>
