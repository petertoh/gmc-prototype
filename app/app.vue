<script setup lang="ts">
import { projectsNetworkQuery } from '~/assets/groq/projectsNetworkQuery'
import { categoriesPageQuery } from '~/assets/groq/categories'

const { data, error } = await useSanityQuery<{
  projectsNetwork: ProjectsNetworkQueryResult
  categoriesPage: CategoriesPageQueryResult
}>(`{
  "projectsNetwork": ${projectsNetworkQuery},
  "categoriesPage": ${categoriesPageQuery}
}`)

if (error.value) {
  console.error(error.value)
}

// Redirect to explore page if not already explored and on the index route
const hasExplored = useState('hasExplored', () => false)
const route = useRoute()
if (
  route.name === 'index' &&
  route.query?.explore !== 'true' &&
  !hasExplored.value
) {
  navigateTo({ path: '/', query: { explore: 'true' } })
  hasExplored.value = true
}

// Make the projects network data available to all child components
provide('projectsNetwork', data.value?.projectsNetwork)
</script>

<template>
  <NuxtLayout>
    <template v-if="data?.categoriesPage" #column-left>
      <ViewMap :page="data.categoriesPage" />
    </template>

    <NuxtPage />
  </NuxtLayout>
</template>
