<template>
  <div class="homepage-sections">
    <section
      v-for="section in sections"
      :key="section._key"
      class="homepage-sections__section"
    >
      <ViewTitle>
        <NuxtLink
          :to="`/${section?.section?.slug || ''}`"
          class="homepage-sections__section-heading-link t-heading"
        >
          <span class="homepage-sections__section-heading-tag">Page: </span>
          {{ section.heading || section?.section?.title }}
        </NuxtLink>
      </ViewTitle>
      <ViewBody>
        <p
          v-if="section?.section?.shortDescription"
          class="homepage-sections__section-description-container"
        >
          {{ section.section.shortDescription }}
          <NuxtLink
            :to="`/${section?.section?.slug || ''}`"
            class="homepage-sections__section-description-link"
          >
            Continue reading
          </NuxtLink>
        </p>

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
                :palette="image.asset?.metadata?.palette || undefined"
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
  margin-top: var(--width-gutter);
}
.homepage-sections__section-heading-tag {
  display: none;
  .homepage-sections__section-heading-link:hover & {
    display: inline;
    opacity: 0.4;
  }
}
.homepage-sections__section-description-container {
  margin: 0;
}
.homepage-sections__section-description-link {
  display: none;
  color: inherit;
  opacity: 0.4;
  .homepage-sections__section-description-container:hover & {
    display: inline;
  }
  &:hover {
    opacity: 1;
    color: var(--color-link);
  }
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
