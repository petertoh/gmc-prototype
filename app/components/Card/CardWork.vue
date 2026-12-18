<template>
  <article class="work-card">
    <h3 class="work-card__title">
      <BaseNode :link="{ to: url }" node-type="work" :hide-tag="true">
        <BaseHoverLabel hover-text="Work:">
          {{ work.title }}
        </BaseHoverLabel>
      </BaseNode>
    </h3>

    <ViewBody>
      <BaseBlocks v-if="work.shortDescription">
        <BaseShortDescription :to="url">{{
          work.shortDescription
        }}</BaseShortDescription>
      </BaseBlocks>

      <div class="work-card__media">
        <BaseFigure v-if="work.media?.[0]?.asset" :image="work.media[0]">
          <template #interaction>
            <LinkRevealMediaTarget
              :to="url"
              :ariaLabel="`${work.title} details`"
              :metadata="work.media?.[0]?.asset?.metadata"
              >{{ work.title }}
            </LinkRevealMediaTarget>
          </template>
        </BaseFigure>

        <BasePlaceholder v-else>
          [No media available]<NuxtLink :to="url" class="work-card__link">
            <span class="visually-hidden">{{ work.title }} details</span>
          </NuxtLink></BasePlaceholder
        >
      </div>
    </ViewBody>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  work: NonNullable<NonNullable<ProjectQueryResult>['works']>[number]
}>()

const url = computed(() => {
  const { params } = useRoute()
  return `/works/${params.categorySlug || 'all'}/${params.projectSlug}/${props.work.slug}`
})
</script>

<style scoped>
.work-card {
  position: relative;
  display: flex;
  flex-direction: column;
}

.work-card__title {
  margin: 1rem auto;
}

.work-card__media {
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

.work-card__link {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
