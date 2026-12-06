<script setup lang="ts">
const data = inject<ProjectsNetworkQueryResult | null>('projectsNetwork')
const tree = computed(() => {
  return data?.categories?.map((category) => {
    return {
      ...category,
      projects: data?.projects?.filter((project) =>
        project.category?.some((cat) => cat.slug === category.slug),
      ),
    }
  })
})
</script>

<template>
  <nav v-if="data && tree?.length">
    <ul>
      <li v-for="category in tree" :key="category.slug">
        <div
          :class="{
            'node-selected': $route.params?.categorySlug === category.slug,
          }"
        >
          <BaseNode
            :link="{ to: `/works/${category.slug}` }"
            :node-type="category._type"
            >{{ category.name }}</BaseNode
          >
        </div>

        <ul v-if="category.projects?.length">
          <li v-for="project in category.projects" :key="project._id">
            <ProjectsTreeWorkNode :work="project" :inline="true" />

            <ul v-if="project.works?.length">
              <li v-for="work in project.works" :key="work._id">
                <ProjectsTreeWorkNode :work="work" :inline="true" />

                <ul v-if="work.related?.length">
                  <li
                    v-for="relatedWork in work.related"
                    :key="relatedWork._id"
                  >
                    <ProjectsTreeWorkNode :work="relatedWork" :inline="true" />
                  </li>
                </ul>
              </li>
            </ul>
            <ul v-if="project.related?.length">
              <li v-for="relatedWork in project.related" :key="relatedWork._id">
                <ProjectsTreeWorkNode :work="relatedWork" :inline="true" />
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
