<template>
  <article class="project-card">
    <h3 class="project-card__title">
      <BaseNode
        :link="{
          to: url,
        }"
        node-type="project"
        :hide-tag="true"
      >
        <span class="project-card__tag" aria-hidden="true">Project: </span
        >{{ project.title }}
      </BaseNode>
    </h3>

    <ViewBody>
      <div class="project-card__media">
        <BaseFigure v-if="image" :image="image" hide-caption>
          <template #interaction>
            <LinkRevealMediaTarget
              :to="url"
              :ariaLabel="`${project.title} details`"
              :palette="image?.asset?.metadata?.palette || undefined"
              >{{ project.title }}
            </LinkRevealMediaTarget>
          </template>
        </BaseFigure>

        <BasePlaceholder v-else>
          [No media available]<NuxtLink :to="url" class="project-card__link">
            <span class="visually-hidden">{{ project.title }} details</span>
          </NuxtLink></BasePlaceholder
        >
      </div>
    </ViewBody>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  project: NonNullable<NonNullable<CategoryQueryResult>['projects']>[number]
}>()

const url = computed(
  () =>
    `/works/${useRoute().params.categorySlug || props.project?.category?.[0]?.slug || 'all'}/${props.project.slug}`,
)

const image = computed(() => {
  if (props.project.media?.asset) {
    return props.project.media
  }
  const workWithMedia = props.project.works?.find((w) => w.media?.asset)
  return workWithMedia?.media
})
</script>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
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
