<template>
  <div v-if="page" class="works">
    <ViewTitle component="h1">{{ page?.title || 'Works' }}</ViewTitle>

    <ViewBody v-if="page.description">
      <BaseBlocks :blocks="page.description" />
    </ViewBody>

    <div class="works__categories">
      <ViewTitle>Categories</ViewTitle>

      <ul class="works__categories-list">
        <li
          v-for="category in page.categories"
          :key="category._key || category._id"
          class="works__category"
        >
          <h3 class="works__category-title">
            <BaseNode
              node-type="category"
              :link="{ to: `/works/${category.slug}` }"
              >{{ category.name }}</BaseNode
            >
          </h3>

          <ViewBody v-if="category.description">
            <BaseBlocks :blocks="category.description" />
          </ViewBody>

          <ViewBody>
            <div class="works__category-media">
              <template
                v-if="category.projectPreviews?.filter((p) => p.media)?.length"
              >
                <BaseFigure
                  v-for="projectPreview in category.projectPreviews?.filter(
                    (p) => !!p.media,
                  )"
                  :key="projectPreview._id"
                  :image="projectPreview.media"
                >
                  <template #interaction>
                    <NuxtLink
                      :to="`/works/${category.slug}/${projectPreview.slug}`"
                      class="works__category-image-link"
                    >
                      <span class="visually-hidden"
                        >{{ projectPreview.title }} details</span
                      >
                    </NuxtLink>
                  </template>

                  <template
                    v-if="!projectPreview.media?.caption"
                    #customCaption
                  >
                    <NuxtLink
                      :to="`/works/${category.slug}/${projectPreview.slug}`"
                      class="works__category-image-title t-caption"
                    >
                      <span
                        class="works__category-image-title-tag"
                        aria-hidden="true"
                        >Work:
                      </span>
                      <span>{{ projectPreview.title }}</span>
                      <span v-if="projectPreview?.dates">, </span>
                      <BaseDate :date="projectPreview?.dates || undefined" />
                    </NuxtLink>
                  </template>
                </BaseFigure>
              </template>

              <BaseFigure
                v-if="
                  (category.projectPreviews?.filter((p) => p.media)?.length ||
                    0) < 2 && category.image?.asset
                "
                :image="category.image"
                hide-caption
              >
                <template #interaction>
                  <NuxtLink
                    :to="`/works/${category.slug}`"
                    class="works__category-image-link"
                  >
                    <span class="visually-hidden"
                      >{{ category.name }} details</span
                    >
                  </NuxtLink>
                </template>
              </BaseFigure>

              <BasePlaceholder
                v-if="
                  (category.projectPreviews?.filter((p) => p.media)?.length ||
                    0) < 2 && !category.image?.asset
                "
              >
                [No media available]
                <NuxtLink
                  :to="`/works/${category.slug}`"
                  class="works__category-image-link"
                >
                  <span class="visually-hidden"
                    >{{ category.name }} details</span
                  >
                </NuxtLink></BasePlaceholder
              >
            </div>
          </ViewBody>
        </li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  page: WorksPageQueryResult
}>()
</script>

<style scoped>
.works__categories {
  margin-top: var(--spacing-view-item);
}
.works__categories-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.works__category {
  margin-bottom: var(--spacing-view-item);
}
.works__category-title {
  display: flex;
  justify-content: center;
}
.works__category-media {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--width-gutter-small);
  margin-top: 1rem;
  &:has(.placeholder) {
    aspect-ratio: 4 / 3;
  }
}
.works__category-image-link {
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.works__category-image-title {
  margin: 0;
  padding-left: var(--width-gutter);
  position: relative;
  color: inherit;
  &:before {
    content: '•';
    position: absolute;
    left: calc(var(--width-gutter) / 2);
  }
  &:hover,
  figure:has(.works__category-image-link:hover) & {
    text-decoration: underline;
    color: var(--color-link);
  }
}

.works__category-image-title-tag {
  display: none;
  .works__category-image-title:hover &,
  figure:has(.works__category-image-link:hover) & {
    display: inline;
    opacity: 0.4;
  }
}
</style>
