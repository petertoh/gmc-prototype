<template>
  <div v-if="category" class="category">
    <template v-if="isSection">
      <ViewTitle>{{ category?.name }}</ViewTitle>
    </template>
    <template v-else>
      <ViewTitle component="div">Category</ViewTitle>
      <ViewPageTitle type="category">{{ category?.name }}</ViewPageTitle>
    </template>

    <ViewBody>
      <BaseBlocks :blocks="category.description" />
    </ViewBody>

    <ViewSection class="category__projects-section">
      <h2 class="visually-hidden">Projects</h2>

      <div v-if="category.projects?.length" class="category__projects">
        <CardProject
          v-for="project in category.projects"
          :key="project._id"
          :project="project"
        />
      </div>
    </ViewSection>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  category: CategoryQueryResult | null
  isSection?: boolean
}>()
</script>

<style scoped>
.category__details {
  margin-bottom: 2em;
}
.category__detail {
  padding-left: var(--width-gutter);
  margin: 0;
}
.category__detail-value {
  opacity: 0.4;
}
.category__projects-section {
  margin-top: 2em;
}
.category__projects {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
  padding-bottom: var(--spacing-view-item);
}
</style>
