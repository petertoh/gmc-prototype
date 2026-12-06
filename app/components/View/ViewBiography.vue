<template>
  <div class="biography">
    <ViewTitle>{{ biography?.title }}</ViewTitle>
    <ViewBody>
      <div class="biography__intro t-heading">
        <BaseBlocks :blocks="biography?.intro || undefined" />
      </div>

      <BaseBlocks :blocks="biography?.bio || undefined" />

      <div class="biography__media">
        <BaseFigure
          v-for="image in biography?.media"
          :key="image._key"
          :image="image"
        />
      </div>
    </ViewBody>
  </div>

  <ClientOnly>
    <Teleport to="#layout-left">
      <div class="biography__sidebar">
        <BaseFigure
          v-for="image in biography?.media"
          :key="image._key"
          :image="image"
        />
      </div>
    </Teleport>
  </ClientOnly>
</template>

<script lang="ts" setup>
const props = defineProps<{
  biography: BiographyQueryResult
}>()
</script>

<style scoped>
.biography__intro {
  margin-bottom: 1em;
}

.biography__media {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--width-gutter-small);
  margin-top: var(--width-gutter);
}
.biography__sidebar {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--width-gutter-small);
  padding: 0 var(--width-gutter-small);
}
</style>
