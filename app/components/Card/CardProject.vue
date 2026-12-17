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
        <BaseHoverLabel hover-text="Project:">
          {{ project.title }}
        </BaseHoverLabel>
      </BaseNode>
    </h3>

    <ViewBody>
      <BaseBlocks v-if="project.shortDescription">
        <BaseShortDescription :to="url">{{
          project.shortDescription
        }}</BaseShortDescription>
      </BaseBlocks>

      <div class="project-card__media">
        <BaseFigure v-if="image" :image="image" hide-caption>
          <template #interaction>
            <LinkRevealMediaTarget
              :to="url"
              :ariaLabel="`${project.title} details`"
              :metadata="image?.asset?.metadata"
              >{{ project.title }} ({{ project.worksCount || 0 }} works)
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

const url = computed(() => {
  const categories =
    'category' in props.project
      ? (props.project.category as
          { slug?: string | null }[] | null | undefined)
      : undefined
  return `/works/${useRoute().params.categorySlug || categories?.[0]?.slug || 'all'}/${props.project.slug}`
})

const image = computed(() => {
  if (props.project.media?.asset) {
    return props.project.media
  }
  const workWithMedia =
    'works' in props.project
      ? props.project.works?.find((w) => w.media?.asset)
      : undefined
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
  margin: 1rem auto;
}

.project-card__media {
  margin-top: 1rem;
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
