<template>
  <div class="biography">
    <div class="biography__text">
      <ViewTitle>{{ biography?.title }}</ViewTitle>
      <BaseBlocks :blocks="biography?.bio || undefined" />
    </div>

    <div class="biography__media">
      <BaseFigure
        v-for="image in (biography?.media || []).slice(0, 2)"
        :key="image._key"
        :image="image"
      />
    </div>

    <div class="biography__media">
      <BaseFigure
        v-for="image in (biography?.media || []).slice(2)"
        :key="image._key"
        :image="image"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  biography: BiographyQueryResult
}>()
</script>

<style scoped>
.biography {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-view-item) var(--width-gutter);
  padding-top: var(--spacing-view-item);
}

.biography__text {
  flex: 1 1 calc(40% - var(--width-gutter));
}

.biography__media {
  flex: 1 1 calc(60% - var(--width-gutter));
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--width-gutter);
}

.biography__sidebar {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--width-gutter-small);
  padding: 0 var(--width-gutter-small);
}
</style>
