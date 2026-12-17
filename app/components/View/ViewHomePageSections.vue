<template>
  <div class="homepage-sections">
    <section
      v-for="section in sections"
      :key="section._key"
      class="homepage-sections__section"
    >
      <ViewTitle>
        <NuxtLink :to="`/${section?.section?.slug || ''}`" class="t-heading">
          {{ section.heading || section?.section?.title }}
        </NuxtLink>
      </ViewTitle>
      <ViewBody>
        <BaseShortDescription
          v-if="section?.section?.shortDescription"
          :to="`/${section?.section?.slug || ''}`"
        >
          {{ section.section.shortDescription }}
        </BaseShortDescription>

        <div class="homepage-sections__media">
          <BaseFigure
            v-for="image in section?.media || section?.section?.media"
            :key="image._key"
            :image="image"
          >
            <template #interaction>
              <LinkRevealMediaTarget
                :to="`/${section?.section?.slug || ''}`"
                :ariaLabel="section?.section?.title || 'View page'"
                :metadata="image.asset?.metadata"
                >{{ section?.section?.title }}
              </LinkRevealMediaTarget>
            </template>
          </BaseFigure>
        </div>
      </ViewBody>
    </section>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  sections: NonNullable<HomePageQueryResult>['sections']
}>()
</script>

<style scoped>
.homepage-sections {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
  padding-bottom: var(--spacing-view-item);
}
.homepage-sections__media {
  display: flex;
  gap: var(--width-gutter-small);
}
.homepage-sections__media-interaction-link {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
