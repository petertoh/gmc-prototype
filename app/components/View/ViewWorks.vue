<template>
  <div v-if="page" class="works">
    <ViewTitle component="h1">Works</ViewTitle>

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
              <BaseFigure
                v-if="category.image?.asset"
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

              <BasePlaceholder v-else>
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
</style>
