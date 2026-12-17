<template>
  <div class="about">
    <div class="about__text">
      <ViewTitle>{{ about?.title }}</ViewTitle>
      <BaseBlocks :blocks="about?.content || undefined" />
    </div>

    <div class="about__media">
      <BaseFigure
        v-for="image in (about?.media || []).slice(0, 2)"
        :key="image._key"
        :image="image"
      />
    </div>

    <div class="about__media">
      <BaseFigure
        v-for="image in (about?.media || []).slice(2)"
        :key="image._key"
        :image="image"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  about: AboutPageQueryResult
}>()
</script>

<style scoped>
.about {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-view-item) var(--width-gutter);
  padding-top: var(--spacing-view-item);
}

.about__text {
  flex: 1 1 calc(40% - var(--width-gutter));
}

.about__media {
  flex: 1 1 calc(60% - var(--width-gutter));
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--width-gutter);
}

.about__sidebar {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--width-gutter-small);
  padding: 0 var(--width-gutter-small);
}
</style>
