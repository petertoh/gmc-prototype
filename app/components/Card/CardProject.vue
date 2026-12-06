<template>
  <article class="project-card">
    <h3 class="project-card__title">
      <BaseNode
        :link="{
          to: `/works/${$route.params.categorySlug || 'all'}/${project.slug}`,
        }"
        node-type="project"
      >
        <span class="project-card__tag" aria-hidden="true">Project: </span
        >{{ project.title }}
      </BaseNode>
    </h3>

    <ViewBody>
      <div class="project-card__media">
        <BaseFigure
          v-if="project.media?.[0]?.asset"
          :image="project.media[0]"
          hide-caption
        >
          <template #interaction>
            <NuxtLink
              :to="`/works/${$route.params.categorySlug || 'all'}/${project.slug}`"
              class="project-card__link"
            >
              <span class="visually-hidden">{{ project.title }} details</span>
            </NuxtLink>
          </template>
        </BaseFigure>

        <BasePlaceholder v-else>
          [No media available]<NuxtLink
            :to="`/works/${$route.params.categorySlug || 'all'}/${project.slug}`"
            class="project-card__link"
          >
            <span class="visually-hidden">{{ project.title }} details</span>
          </NuxtLink></BasePlaceholder
        >
      </div>
    </ViewBody>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  project: NonNullable<NonNullable<ProjectQueryResult>['projects']>[number]
}>()
</script>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: );
}

.project-card__title {
  margin: 0 auto;
}

.project-card__tag {
  display: none;
  .project-card:has(.project-card__link:hover) &,
  .node:hover & {
    display: inline;
    opacity: 0.4;
  }
}

.project-card__media {
  &:has(.placeholder) {
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 3;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.project-card__link {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
