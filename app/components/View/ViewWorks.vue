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
              :hide-tag="true"
              >{{ category.name }}</BaseNode
            >
          </h3>

          <ViewBody v-if="category.description">
            <BaseBlocks :blocks="category.description" />
          </ViewBody>

          <ViewBody>
            <div class="works__category-media">
              <BaseFigure v-if="category.image?.asset" :image="category.image">
                <template #interaction>
                  <LinkRevealMediaTarget
                    :to="`/works/${category.slug}`"
                    :ariaLabel="`${category.name} details`"
                    :palette="
                      category.image.asset?.metadata?.palette || undefined
                    "
                    >{{ category.name }}
                  </LinkRevealMediaTarget>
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
