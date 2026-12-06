<template>
  <div class="biography-intro">
    <ViewTitle>{{ biography?.title }}</ViewTitle>
    <ViewBody>
      <BaseBlocks :blocks="biography?.intro || undefined" />

      <div class="biography-intro__media">
        <BaseFigure
          v-for="image in biography?.media"
          :key="image._key"
          :image="image"
        />
      </div>
    </ViewBody>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  biography: BiographyIntroQueryResult
}>()
</script>

<style scoped>
.biography-intro__media {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--width-gutter-small);
  margin-top: var(--width-gutter);
}
</style>
